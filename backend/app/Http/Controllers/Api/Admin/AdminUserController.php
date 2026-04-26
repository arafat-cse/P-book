<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserBookAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->withCount('accesses')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(min($request->integer('per_page', 20), 100));

        return response()->json([
            'data' => $users->items(),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    public function userAccesses(User $user): JsonResponse
    {
        $accesses = UserBookAccess::with('book:id,title,slug')
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json(['data' => $accesses]);
    }

    public function toggleAccess(Request $request, UserBookAccess $access): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'in:approved,rejected,revoked'],
        ]);

        $access->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Access status updated.',
            'access' => $access->fresh(['book:id,title,slug']),
        ]);
    }
}
