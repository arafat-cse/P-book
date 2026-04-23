<?php

namespace App\Http\Middleware;

use App\Models\Book;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureBookAccess
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $book = $request->route('book');

        if (! $user) {
            return response()->json([
                'message' => 'Authentication is required.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        if (! $book instanceof Book || ! $user->hasApprovedAccessTo($book)) {
            return response()->json([
                'message' => 'You do not have access to this book.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
