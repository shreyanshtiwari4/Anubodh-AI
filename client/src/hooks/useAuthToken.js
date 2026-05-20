import { useAuth0 } from "@auth0/auth0-react";

function useAuthToken() {
  const { getAccessTokenSilently } = useAuth0();

  const getToken = async () => {
    const token = await getAccessTokenSilently({
      authorizationParams: {
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
      },
    });

    return token;
  };

  return { getToken };
}

export default useAuthToken;