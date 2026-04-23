<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
            'role' => 'user',
        ]);

        $token = $this->issueToken($user);

        return response()->json([
            'message' => 'Registration successful.',
            'token' => $token,
            'user' => $this->userPayload($user),
        ], JsonResponse::HTTP_CREATED);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->string('email')->toString())->first();

        if (! $user || ! Hash::check($request->string('password')->toString(), $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $this->issueToken($user);

        return response()->json([
            'message' => 'Login successful.',
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function adminLogin(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->string('email')->toString())->first();

        if (! $user || ! $user->isAdmin() || ! Hash::check($request->string('password')->toString(), $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Admin credentials are invalid.'],
            ]);
        }

        $token = $this->issueToken($user);

        return response()->json([
            'message' => 'Admin login successful.',
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json([
            'user' => $this->userPayload(request()->user()->loadCount([
                'notes',
                'bookmarks',
                'bookAccesses as approved_books_count' => fn ($query) => $query->where('status', 'approved'),
            ])),
        ]);
    }

    public function logout(): JsonResponse
    {
        $token = request()->user()?->currentAccessToken();

        if ($token) {
            $token->delete();
        }

        return response()->json([
            'message' => 'Logout successful.',
        ]);
    }

    private function issueToken(User $user): string
    {
        return $user->createToken(
            $user->isAdmin() ? 'admin-token' : 'user-token',
            $user->isAdmin() ? ['admin'] : ['*']
        )->plainTextToken;
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'approved_books_count' => $user->approved_books_count ?? null,
            'notes_count' => $user->notes_count ?? null,
            'bookmarks_count' => $user->bookmarks_count ?? null,
        ];
    }
}
