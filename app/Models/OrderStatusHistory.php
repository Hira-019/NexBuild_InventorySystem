<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderStatusHistory extends Model
{
    protected $fillable = ['order_id', 'from_status', 'to_status', 'user_id'];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}