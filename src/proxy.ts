import { type NextRequest, NextResponse } from "next/server"

type PublicRoute = {
  path: string
  access: "public"
  whenAuthenticated?: "redirect"
}

const routes: readonly PublicRoute[] = [
  { path: "/login", access: "public", whenAuthenticated: "redirect" },
  { path: "/register", access: "public", whenAuthenticated: "redirect" },
]

const DEFAULT_AUTHENTICATED_REDIRECT = "/"
const DEFAULT_UNAUTHENTICATED_REDIRECT = "/login"

function matchesRoute(routePath: string, pathname: string) {
  if (routePath.endsWith("/*")) {
    const prefix = routePath.slice(0, -2)
    return pathname === prefix || pathname.startsWith(`${prefix}/`)
  }

  return routePath === pathname
}

function isAuthenticated(request: NextRequest) {
  return (
    request.cookies.has("better-auth.session_token") ||
    request.cookies.has("__Secure-better-auth.session_token")
  )
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const authenticated = isAuthenticated(request)
  const matchedRoute = routes.find((route) =>
    matchesRoute(route.path, pathname),
  )

  if (matchedRoute?.access === "public") {
    if (authenticated && matchedRoute.whenAuthenticated === "redirect") {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = DEFAULT_AUTHENTICATED_REDIRECT
      return NextResponse.redirect(redirectUrl)
    }

    return NextResponse.next()
  }

  if (!authenticated) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = DEFAULT_UNAUTHENTICATED_REDIRECT
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
}
