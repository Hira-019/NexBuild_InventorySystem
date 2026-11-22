<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', fn () => response()->json(['message' => 'pong']));
Route::get('/users', fn () => \App\Models\User::where('role', 'customer')->select('id', 'name', 'email')->get());


use App\Http\Controllers\DashboardController;
Route::get('/dashboard', [DashboardController::class, 'summary']);

Route::get('/products/low-stock', [ProductController::class, 'lowStock']);
Route::get('/products/export', [ProductController::class, 'export']);
Route::get('/products', [ProductController::class, 'index']);
Route::post('/products', [ProductController::class, 'store']);
Route::put('/products/{product}', [ProductController::class, 'update']);
Route::delete('/products/{product}', [ProductController::class, 'destroy']);

Route::get('/stock-movements', [ProductController::class, 'allMovements']);
Route::get('/products/{product}/movements', [ProductController::class, 'movements']);


Route::get('/orders', [OrderController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{order}', [OrderController::class, 'show']);
Route::put('/orders/{order}', [OrderController::class, 'update']);
Route::delete('/orders/{order}', [OrderController::class, 'destroy']);
Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);