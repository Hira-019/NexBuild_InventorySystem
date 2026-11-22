<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with('user:id,name', 'items')->orderBy('created_at', 'desc');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%$search%")
                  ->orWhereHas('user', function ($sub) use ($search) {
                      $sub->where('name', 'like', "%$search%");
                  });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $order = DB::transaction(function () use ($validated) {
            $order = Order::create([
                'user_id' => $validated['user_id'],
                'status' => 'draft',
                'total' => 0,
                'delivery_fee' => 250,
            ]);

            $subtotal = 0;

            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->find($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, 'Not enough stock for ' . $product->name);
                }

                $product->decrement('stock', $item['quantity']);

                StockMovement::create([
                    'product_id' => $product->id,
                    'type' => 'out',
                    'quantity' => $item['quantity'],
                    'reason' => 'Order created (draft)',
                    'user_id' => 1,
                ]);

                $subtotal += $product->price * $item['quantity'];

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price_at_order' => $product->price,
                ]);
            }

            $order->update(['total' => $subtotal + $order->delivery_fee]);

            $order->statusHistory()->create([
                'from_status' => null,
                'to_status' => 'draft',
                'user_id' => $validated['user_id'],
            ]);

            return $order;
        });

        return $order->load('items.product');
    }

    public function show(Order $order)
    {
        return $order->load('user:id,name', 'items.product:id,name,product_code', 'statusHistory');
    }

    public function update(Request $request, Order $order)
    {
        if ($order->status !== 'draft') {
            return response()->json(['message' => 'Only draft orders can be edited'], 422);
        }

        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        DB::transaction(function () use ($order, $validated) {
            foreach ($order->items as $oldItem) {
                Product::where('id', $oldItem->product_id)->increment('stock', $oldItem->quantity);

                StockMovement::create([
                    'product_id' => $oldItem->product_id,
                    'type' => 'in',
                    'quantity' => $oldItem->quantity,
                    'reason' => 'Order #' . $order->id . ' edited (old stock returned)',
                    'user_id' => 1,
                ]);
            }

            $order->items()->delete();

            $subtotal = 0;

            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->find($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, 'Not enough stock for ' . $product->name);
                }

                $product->decrement('stock', $item['quantity']);

                StockMovement::create([
                    'product_id' => $product->id,
                    'type' => 'out',
                    'quantity' => $item['quantity'],
                    'reason' => 'Order #' . $order->id . ' edited (new stock)',
                    'user_id' => 1,
                ]);

                $subtotal += $product->price * $item['quantity'];

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price_at_order' => $product->price,
                ]);
            }

            $order->update(['total' => $subtotal + $order->delivery_fee]);
        });

        return $order->load('items.product');
    }

    public function destroy(Order $order)
    {
        if (!in_array($order->status, ['draft', 'confirmed'])) {
            return response()->json(['message' => 'Only draft or confirmed orders can be deleted'], 422);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                Product::where('id', $item->product_id)->increment('stock', $item->quantity);

                StockMovement::create([
                    'product_id' => $item->product_id,
                    'type' => 'in',
                    'quantity' => $item->quantity,
                    'reason' => 'Order #' . $order->id . ' deleted (stock returned)',
                    'user_id' => 1,
                ]);
            }

            $order->items()->delete();
            $order->statusHistory()->delete();
            $order->delete();
        });

        return response()->json(['message' => 'deleted']);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:draft,confirmed,packed,dispatched,delivered,cancelled',
        ]);

        $allowed = [
            'draft' => ['confirmed', 'cancelled'],
            'confirmed' => ['packed', 'cancelled'],
            'packed' => ['dispatched', 'cancelled'],
            'dispatched' => ['delivered'],
            'delivered' => [],
            'cancelled' => [],
        ];

        if (!in_array($validated['status'], $allowed[$order->status])) {
            return response()->json(['message' => 'Invalid status transition'], 422);
        }

        DB::transaction(function () use ($order, $validated) {
            $old = $order->status;

            if ($validated['status'] === 'cancelled') {
                foreach ($order->items as $item) {
                    Product::where('id', $item->product_id)->increment('stock', $item->quantity);

                    StockMovement::create([
                        'product_id' => $item->product_id,
                        'type' => 'in',
                        'quantity' => $item->quantity,
                        'reason' => 'Order #' . $order->id . ' cancelled',
                        'user_id' => 1,
                    ]);
                }
            }

            $order->update(['status' => $validated['status']]);

            $order->statusHistory()->create([
                'from_status' => $old,
                'to_status' => $validated['status'],
                'user_id' => $order->user_id,
            ]);
        });

        return $order->load('items.product');
    }
}