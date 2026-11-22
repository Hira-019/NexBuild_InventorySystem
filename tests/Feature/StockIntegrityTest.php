<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockIntegrityTest extends TestCase
{
    use RefreshDatabase;

    public function test_prevents_overselling()
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Test', 
            'product_code' => 't-1', 
            'price' => 100, 
            'stock' => 1
        ]);

        $response = $this->postJson('/api/orders', [
            'user_id' => $user->id,
            'items' => [['product_id' => $product->id, 'quantity' => 2]]
        ]);

        $response->assertStatus(422);
        $this->assertEquals(1, $product->fresh()->stock);
    }

    public function test_cancellation_restores_stock_only_once()
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Test 2', 
            'product_code' => 't-2', 
            'price' => 100, 
            'stock' => 5
        ]);

        $order = Order::create([
            'user_id' => $user->id,
            'status' => 'confirmed',
            'total' => 100,
            'delivery_fee' => 0
        ]);
        
        $order->items()->create([
            'product_id' => $product->id,
            'quantity' => 2,
            'price_at_order' => 100
        ]);
        
        $product->decrement('stock', 2);

        $this->patchJson("/api/orders/{$order->id}/status", ['status' => 'cancelled']);
        $this->assertEquals(5, $product->fresh()->stock);

        $response = $this->patchJson("/api/orders/{$order->id}/status", ['status' => 'cancelled']);
        $response->assertStatus(422);
        
        $this->assertEquals(5, $product->fresh()->stock);
    }

    public function test_stock_adjustment_is_logged()
    {
        $product = Product::create([
            'name' => 'Test 3', 
            'product_code' => 't-3', 
            'price' => 100, 
            'stock' => 10
        ]);

        $this->putJson("/api/products/{$product->id}", [
            'name' => 'Test 3',
            'product_code' => 't-3',
            'price' => 100,
            'stock' => 8
        ]);

        $this->assertEquals(8, $product->fresh()->stock);
        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $product->id,
            'type' => 'adjustment',
            'quantity' => -2
        ]);
    }
}