
def classify_url_scan(analysis: dict) -> dict:
    """
    Converts VirusTotal analysis statistics
    into a simple NIRVANA security assessment.
    """

    status = analysis.get("status", "unknown")
    stats = analysis.get("stats", {})

    # Check whether VirusTotal has completed its analysis
    if status != "completed":
        return {
            "risk_level": "PENDING",
            "message": "URL analysis is not complete yet.",
            "malicious_detections": 0,
            "suspicious_detections": 0
        }

    malicious = stats.get("malicious", 0)
    suspicious = stats.get("suspicious", 0)

    if malicious > 0:
        risk_level = "MALICIOUS"
        message = "Security engines have identified this URL as malicious."

    elif suspicious > 0:
        risk_level = "SUSPICIOUS"
        message = "Some security engines have flagged this URL as suspicious."

    else:
        risk_level = "NO DETECTIONS"
        message = "No malicious or suspicious detections were reported. This does not guarantee safety."

    return {
        "risk_level": risk_level,
        "message": message,
        "malicious_detections": malicious,
        "suspicious_detections": suspicious,
        "harmless": stats.get("harmless", 0),
        "undetected": stats.get("undetected", 0)
    }
