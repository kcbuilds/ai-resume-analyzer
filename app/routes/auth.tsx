import { usePuterStore } from "../lib/puter";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router"; 

export const meta = () => ([
  { title: "ResuAlign | Auth" },
  { name: "description", content: "Access your ResuAlign account to analyze and improve your resume instantly with powerful AI tools." },
]);



const Auth = () => {
  const { isLoading, auth } = usePuterStore();
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const next = params.get("next") || "/";

  useEffect(() => {
    if (!isLoading && auth.isAuthenticated) {
      navigate(next, { replace: true });
    }
  }, [auth.isAuthenticated, isLoading, next, navigate]);

  const handleSignIn = async () => {
    try {
        await auth.signIn();
        navigate(next, { replace: true });
    } catch (error) {
        console.error("Sign-in failed:", error);
        alert("Sign-in failed. Please check the console for details.");
    }
  };

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen flex items-center justify-center p-4">
      <div className="gradient-border shadow-lg">
        <section className="flex flex-col gap-8 bg-white rounded-2xl p-6 md:p-10">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1>Welcome</h1>
            <h2>Log In to Continue Your Job Journey</h2>
          </div>
          <div>
            {isLoading ? (
              <button disabled className="auth-button animate-pulse">
                <p>Signing you in...</p>
              </button>
            ) : (
              <>
                {auth.isAuthenticated ? (
                  <button className="auth-button" onClick={() => auth.signOut()}>
                    <p>Log Out</p>
                  </button>
                ) : (
                  <button className="auth-button" onClick={handleSignIn}>
                    <p>Log In</p>
                  </button>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Auth;

