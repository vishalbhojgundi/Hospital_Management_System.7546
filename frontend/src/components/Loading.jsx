
import React from "react";
import { LoaderCircle } from "lucide-react";

const Loading = ({ message = "Loading...", fullScreen = false }) => {
    return (
        <div className={`loading-container ${fullScreen ? "full-screen" : ""}`}>
            <LoaderCircle className="loading-spinner" size={35} />
            <p>{message}</p>
        </div>
    );
};

export default Loading;
