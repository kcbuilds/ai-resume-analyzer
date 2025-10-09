import {Link} from "react-router";
import SignOutButton from "../components/SignOutButton";

const Navbar = () => {
    // Define a consistent button style for the navigation links
    // Retaining p-3 for height consistency
    const linkStyle = "text-gray-600 hover:text-gray-900 font-medium transition duration-150 p-3"; 

    return (
        // Keep w-full for full width. Adjusted padding for a moderate height.
        <nav className="navbar w-full flex justify-between items-center py-4 bg-transparent"> 
            
            {/* Content Wrapper: Use a max-width and margin auto (mx-auto) 
               to make the content stretch across a wide, centered area.
            */}
            <div className="flex items-center w-full max-w-screen-xl justify-between mx-auto"> 
            
                {/* 1. Logo / Home Link (Left Side) */}
                <Link to="/" className="flex-shrink-0 mr-12 py-3"> {/* Added py-3 for vertical alignment */}
                    <p className="text-2xl font-bold text-gradient">RESUMIND</p>
                </Link>
                
                {/* 2. Navigation Links (Center) - Use flex-grow to push action buttons
                <div className="flex items-center  flex-grow display: none;"> 
                    <Link to="/" className={linkStyle}>
                        Home
                    </Link>
                    <Link to="/recent" className={linkStyle}> 
                        Recent
                    </Link>
                </div> */}
                
                {/* 3. Action Buttons (Far Right) */}
                <div className="flex  space-x-3 flex-shrink-0 py-3 w-1/4 justify-center "> {/* Added py-3 for vertical alignment */}
                    
                    {/* Upload Resume Button */}
                    <Link 
                        to="/upload" 
                        className="primary-button p-3 text-sm font-medium justify-center items-center flex w-full" 
                    >
                        Upload Resume
                    </Link>
                    
                    {/* SignOutButton component */}
                    <SignOutButton /> 
                </div>

            </div>
        </nav>
    )
}
export default Navbar