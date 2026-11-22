<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index()
    {
        return Product::orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string',
        'product_code' => 'required|string|unique:products,product_code',
        'price' => 'required|numeric',
        'stock' => 'integer|min:0',
    ]);

    $validated['product_code'] = strtolower($validated['product_code']);

    return DB::transaction(function () use ($validated) {
        $product = Product::create($validated);

        if ($product->stock > 0) {
            StockMovement::create([
                'product_id' => $product->id,
                'type' => 'in',
                'quantity' => $product->stock,
                'reason' => 'Initial stock on product creation',
                'user_id' => 1,
            ]);
        }

        return $product;
    });
}

    public function update(Request $request, Product $product)
{
    $validated = $request->validate([
        'name' => 'required|string',
        'product_code' => 'required|string|unique:products,product_code,' . $product->id,
        'price' => 'required|numeric',
        'stock' => 'integer|min:0',
    ]);

    $validated['product_code'] = strtolower($validated['product_code']);

    DB::transaction(function () use ($product, $validated) {
        $oldStock = $product->stock;
        $newStock = $validated['stock'];

        $product->update($validated);

        if ($oldStock != $newStock) {
            StockMovement::create([
                'product_id' => $product->id,
                'type' => 'adjustment',
                'quantity' => $newStock - $oldStock,
                'reason' => 'Manual edit in product editor',
                'user_id' => null,
            ]);
        }
    });

    return $product;
}

    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json(['message' => 'deleted']);
    }

    public function export()
    {
        $products = Product::orderBy('created_at', 'desc')->get();

        $filename = 'products_' . date('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"$filename\"",
        ];

        $callback = function () use ($products) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Name', 'Code', 'Price (PKR)', 'Stock']);

            foreach ($products as $product) {
                fputcsv($file, [
                    $product->id,
                    $product->name,
                    $product->product_code,
                    round($product->price),
                    $product->stock,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function lowStock()
    {
        return Product::where('stock', '<', 5)
            ->orderBy('stock', 'asc')
            ->get();
    }

    public function movements(Product $product)
    {
        return $product->stockMovements()
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function allMovements()
{
    return \App\Models\StockMovement::with('product:id,name', 'user:id,name')
        ->orderBy('created_at', 'desc')
        ->get();
}
}