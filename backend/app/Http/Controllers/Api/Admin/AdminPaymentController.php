<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\UserBookAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminPaymentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $payments = Payment::with(['user:id,name,email', 'book:id,title,slug,cover_image_path,price', 'reviewer:id,name'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')->toString()))
            ->latest()
            ->paginate(min($request->integer('per_page', 20), 100));

        return response()->json([
            'data' => $payments->through(fn (Payment $payment) => [
                'id' => $payment->id,
                'transaction_id' => $payment->transaction_id,
                'provider' => $payment->provider,
                'amount' => (float) $payment->amount,
                'status' => $payment->status,
                'notes' => $payment->notes,
                'admin_feedback' => $payment->admin_feedback,
                'reviewed_at' => $payment->reviewed_at?->toIso8601String(),
                'created_at' => $payment->created_at?->toIso8601String(),
                'user' => $payment->user ? [
                    'id' => $payment->user->id,
                    'name' => $payment->user->name,
                    'email' => $payment->user->email,
                ] : null,
                'book' => $payment->book?->toListArray($payment->user),
                'reviewer' => $payment->reviewer ? [
                    'id' => $payment->reviewer->id,
                    'name' => $payment->reviewer->name,
                ] : null,
            ])->items(),
            'meta' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
            ],
        ]);
    }

    public function approve(Request $request, Payment $payment): JsonResponse
    {
        $request->validate([
            'admin_feedback' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $payment) {
            $payment->update([
                'status' => 'approved',
                'admin_feedback' => $request->input('admin_feedback'),
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);

            UserBookAccess::updateOrCreate(
                ['user_id' => $payment->user_id, 'book_id' => $payment->book_id],
                ['status' => 'approved', 'payment_id' => $payment->id, 'granted_at' => now()]
            );
        });

        return response()->json([
            'message' => 'Payment approved and book access granted.',
            'payment' => $payment->fresh()->only([
                'id',
                'transaction_id',
                'provider',
                'status',
                'admin_feedback',
                'reviewed_at',
            ]),
        ]);
    }

    public function reject(Request $request, Payment $payment): JsonResponse
    {
        $validated = $request->validate([
            'admin_feedback' => ['required', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $payment, $validated) {
            $payment->update([
                'status' => 'rejected',
                'admin_feedback' => $validated['admin_feedback'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);

            UserBookAccess::updateOrCreate(
                ['user_id' => $payment->user_id, 'book_id' => $payment->book_id],
                ['status' => 'rejected', 'payment_id' => $payment->id, 'granted_at' => null]
            );
        });

        return response()->json([
            'message' => 'Payment rejected.',
            'payment' => $payment->fresh()->only([
                'id',
                'transaction_id',
                'provider',
                'status',
                'admin_feedback',
                'reviewed_at',
            ]),
        ]);
    }
}
