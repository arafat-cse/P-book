<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $recentPayments = Payment::with(['user:id,name,email', 'book:id,title,slug'])
            ->latest()
            ->take(8)
            ->get()
            ->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'transaction_id' => $payment->transaction_id,
                'provider' => $payment->provider,
                'amount' => (float) $payment->amount,
                'status' => $payment->status,
                'created_at' => $payment->created_at?->toIso8601String(),
                'user' => $payment->user ? [
                    'id' => $payment->user->id,
                    'name' => $payment->user->name,
                    'email' => $payment->user->email,
                ] : null,
                'book' => $payment->book ? [
                    'id' => $payment->book->id,
                    'title' => $payment->book->title,
                    'slug' => $payment->book->slug,
                ] : null,
            ]);

        return response()->json([
            'stats' => [
                'books' => Book::count(),
                'published_books' => Book::where('is_published', true)->count(),
                'users' => User::where('role', 'user')->count(),
                'pending_payments' => Payment::where('status', 'pending')->count(),
                'approved_revenue' => (float) Payment::where('status', 'approved')->sum('amount'),
            ],
            'recent_payments' => $recentPayments,
        ]);
    }
}
