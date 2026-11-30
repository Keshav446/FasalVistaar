
import React from "react";

function VerificationBadge({ status }) {
    const badgeDetails = {
        verified: {
            label: "Verified",
            className: "verified"
        },
        pending: {
            label: "Pending Verification",
            className: "pending"
        },
        suspicious: {
            label: "Suspicious Product",
            className: "suspicious"
        },
        unverified: {
            label: "Unverified",
            className: "unverified"
        },
        failed: {
            label: "Verification Failed",
            className: "failed"
        }
    };

    const currentBadge = badgeDetails[status] || {
        label: "Unknown Status",
        className: "pending"
    };

    return (
        <span className={`verification-badge ${currentBadge.className}`}>
            {currentBadge.label}
        </span>
    );
}

export default VerificationBadge;
