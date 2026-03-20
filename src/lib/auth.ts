"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { authApi } from "./api"

const COOKIE_NAME = "auth_token"
const COOKIE_OPTS = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "lax" as const,
	path: "/",
	maxAge: 60 * 30, // 30 min — matches backend ACCESS_TOKEN_EXPIRE_MINUTES
}

export async function login(
	_prevState: { error?: string } | undefined,
	formData: FormData,
) {
	const email = formData.get("email") as string
	const password = formData.get("password") as string

	try {
		const tokens = await authApi.login({ email, password })
		const cookieStore = await cookies()
		cookieStore.set(COOKIE_NAME, tokens.access_token, COOKIE_OPTS)
	} catch (err: unknown) {
		const message = err instanceof Error ? err.message : "Login failed"
		return { error: message }
	}

	redirect("/home")
}

export async function logout() {
	const cookieStore = await cookies()
	cookieStore.delete(COOKIE_NAME)
	redirect("/login")
}

export async function getSession() {
	const cookieStore = await cookies()
	const token = cookieStore.get(COOKIE_NAME)?.value
	if (!token) return null

	try {
		const user = await authApi.me(token)
		return { user, token }
	} catch {
		return null
	}
}
