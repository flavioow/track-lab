import { auth } from "@/lib/auth"
import { ButtonSignOut } from "./button-signout"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export default async function Main() {
  const session = await auth.api.getSession({
    headers: await headers()
  })

  if (!session) redirect("/")

  return (
    <main className="container mx-auto min-h-screen flex items-center justify-center flex-col">
      <h1 className="text-2xl font-bold mb-2">Página dashboard</h1>
      <h3 className="mb-4">Usuario logado: {session.user.name}</h3>
      <ButtonSignOut />
    </main>
  )
}
