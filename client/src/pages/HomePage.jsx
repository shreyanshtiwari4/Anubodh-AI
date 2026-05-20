import { useAuth0 } from "@auth0/auth0-react";

import { Button } from "@/components/ui/button";

function HomePage() {
  const {
    loginWithRedirect,
    logout,
    isAuthenticated,
    user,
  } = useAuth0();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">

      <h1 className="text-5xl font-bold">
        Anubodh-AI
      </h1>

      {!isAuthenticated ? (
        <Button onClick={() => loginWithRedirect()}>
          Login
        </Button>
      ) : (
        <div className="flex flex-col items-center gap-4">

          <p>
            Welcome, {user?.name}
          </p>

          <Button
            variant="destructive"
            onClick={() =>
              logout({
                logoutParams: {
                  returnTo: window.location.origin,
                },
              })
            }
          >
            Logout
          </Button>

        </div>
      )}
    </div>
  );
}

export default HomePage;