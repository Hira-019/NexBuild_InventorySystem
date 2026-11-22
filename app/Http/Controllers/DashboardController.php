<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function summary()
    {
        $products = Product::all();
        
        $lowStockCount = $products->where('stock', '<', 5)->where('stock', '>', 0)->count();
        $inStockCount = $products->where('stock', '>=', 5)->count();

        $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total');
        $totalOrders = Order::count();
        
        $statusCounts = Order::select('status')
            ->selectRaw('count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $topSelling = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_sold'))
            ->with('product:id,name')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->take(3)
            ->get();

        return response()->json([
            'total_products' => $products->count(),
            'in_stock' => $inStockCount,
            'low_stock' => $lowStockCount,
            'total_orders' => $totalOrders,
            'total_revenue' => $totalRevenue,
            'status_counts' => $statusCounts,
            'low_stock_list' => $products->where('stock', '<', 5)->where('stock', '>', 0)->take(5)->values(),
            'top_selling' => $topSelling,
        ]);
    }
}