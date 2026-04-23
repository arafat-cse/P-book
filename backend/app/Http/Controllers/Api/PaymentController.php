<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PaymentStoreRequest;
use App\Models\Book;
use App\Models\Payment;
use App\Models\UserBookAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(): JsonResponse
    {
        $payments = request()->user()->payments()
            ->with('book:id,title,slug,cover_image_path,price')
            ->latest()
            ->get()
            ->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'transaction_id' => $payment->transaction_id,
                'provider' => $payment->provider,
                'amount' => (float) $payment->amount,
                'status' => $payment->status,
                'notes' => $payment->notes,
                'admin_feedback' => $payment->admin_feedback,
                'reviewed_at' => $payment->reviewed_at?->toIso8601String(),
                'created_at' => $payment->created_at?->toIso8601String(),
                'book' => $payment->book?->toListArray(request()->user()),
            ]);

        return response()->json([
            'payments' => $payments,
        ]);
    }

    public function store(PaymentStoreRequest $request, Book $book): JsonResponse
    {
        abort_unless($book->is_published, JsonResponse::HTTP_NOT_FOUND);

        $user = $request->user();

        if ($user->hasApprovedAccessTo($book)) {
            return response()->json([
                'message' => 'You already have access to this book.',
            ], JsonResponse::HTTP_CONFLICT);
        }

        if ((float) $book->price === 0.0) {
            UserBookAccess::updateOrCreate(
                ['user_id' => $user->id, 'book_id' => $book->id],
                ['status' => 'approved', 'payment_id' => null, 'granted_at' => now()]
            );

            return response()->json([
                'message' => 'This free book has been added to your library.',
                'book' => $book->toDetailArray($user),
            ], JsonResponse::HTTP_CREATED);
        }

        $pendingPaymentExists = $user->payments()
            ->where('book_id', $book->id)
            ->where('status', 'pending')
            ->exists();

        if ($pendingPaymentExists) {
            return response()->json([
                'message' => 'A payment for this book is already pending review.',
            ], JsonResponse::HTTP_UNPROCESSABLE_ENTITY);
        }

        $request->validate([
            'provider' => ['required'],
            'transaction_id' => ['required'],
        ]);

        $payment = DB::transaction(function () use ($request, $user, $book) {
            $payment = Payment::create([
                'user_id' => $user->id,
                'book_id' => $book->id,
                'transaction_id' => $request->string('transaction_id')->toString(),
                'provider' => $request->string('provider')->toString(),
                'amount' => $book->price,
                'status' => 'pending',
                'notes' => $request->input('notes'),
            ]);

            UserBookAccess::updateOrCreate(
                ['user_id' => $user->id, 'book_id' => $book->id],
                ['status' => 'pending', 'payment_id' => $payment->id, 'granted_at' => null]
            );

            return $payment;
        });

        return response()->json([
            'message' => 'Payment submitted successfully and is pending review.',
            'payment' => [
                'id' => $payment->id,
                'transaction_id' => $payment->transaction_id,
                'provider' => $payment->provider,
                'amount' => (float) $payment->amount,
                'status' => $payment->status,
                'book' => $book->toListArray($user),
            ],
        ], JsonResponse::HTTP_CREATED);
    }
}
