import { OctagonExclamationPoint } from 'lucide-react';
import { useNavigate } from "react-router";


export const FetchError = ({message="Failed to load. Please check your internet connection and try again."}) => {
	const navigate = useNavigate();
	return (
		<div className="z-50 fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
		<div className="flex flex-col items-center justify-center gap-4 py-10">
			<div className="flex items-center justify-center bg-red-100 rounded-lg px-4 py-3">
                <OctagonExclamationPoint className="text-red-500 text-lg mr-2" />
				<h3 className="text-red-500 text-md">
					{message}
				</h3>
			</div>
			<div className="flex items-center gap-4">
			<button onClick={()=>navigate("/")} className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-red-700/25">
				Go to Home
			</button>
			<button onClick={()=>window.location.reload()} className="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-green-700/25">
				Reload Page
			</button>
			</div>
		</div>
		</div>
	);
};