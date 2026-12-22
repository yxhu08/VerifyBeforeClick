
import re


# Words and patterns commonly found in scam messages
SCAM_RULES = {
    "credential_request": {
        "patterns": [
            r"\botp\b",
            r"\bpassword\b",
            r"\bpin\b",
            r"\bcvv\b",
            r"\bcard details\b",
            r"\bbank details\b",
            r"\blogin credentials\b",
        ],
        "score": 35,
        "reason": "The message requests sensitive personal or banking information."
    },

    "payment_request": {
        "patterns": [
            r"\bregistration fee\b",
            r"\bprocessing fee\b",
            r"\bsecurity deposit\b",
            r"\bpay now\b",
            r"\badvance payment\b",
            r"\bpayment required\b",
            r"\btransfer money\b",
        ],
        "score": 30,
        "reason": "The message asks for an upfront payment or financial transfer."
    },

    "urgency": {
        "patterns": [
            r"\bimmediately\b",
            r"\bact now\b",
            r"\bwithin \d+ hours?\b",
            r"\baccount will be blocked\b",
            r"\blimited time\b",
            r"\burgent\b",
            r"\bexpires today\b",
        ],
        "score": 20,
        "reason": "The message uses urgency or pressure to encourage quick action."
    },

    "suspicious_opportunity": {
        "patterns": [
            r"\bguaranteed job\b",
            r"\bselected for (?:an? )?internship\b",
            r"\bwork from home\b",
            r"\bearn \d+ per day\b",
            r"\bno interview required\b",
            r"\bprize winner\b",
            r"\bclaim your reward\b",
        ],
        "score": 15,
        "reason": "The message contains an opportunity or reward claim that deserves verification."
    },
}


def scan_message(message: str) -> dict:
    """
    Analyse a message using explainable, rule-based checks.
    """

    if not isinstance(message, str) or not message.strip():
        return {
            "risk_level": "UNKNOWN",
            "risk_score": 0,
            "reasons": [],
            "recommendations": [
                "Provide a non-empty message to analyse."
            ]
        }

    detected_reasons = []
    risk_score = 0
    detected_categories = []

    text = message.lower()

    # Check each scam-related rule
    for category, rule in SCAM_RULES.items():
        for pattern in rule["patterns"]:
            if re.search(pattern, text):
                risk_score += rule["score"]
                detected_reasons.append(rule["reason"])
                detected_categories.append(category)
                break

    # Detect URLs
    urls = re.findall(
        r"https?://[^\s<>\"']+|www\.[^\s<>\"']+",
        message,
        re.IGNORECASE
    )

    if urls:
        risk_score += 10
        detected_reasons.append(
            "The message contains a link. Verify the website before opening it."
        )
        detected_categories.append("contains_link")

    # Keep score within 100
    risk_score = min(risk_score, 100)

    # Classify risk
    if risk_score >= 60:
        risk_level = "HIGH"
    elif risk_score >= 30:
        risk_level = "MEDIUM"
    elif risk_score > 0:
        risk_level = "LOW"
    else:
        risk_level = "NO OBVIOUS WARNING SIGNS"

    # Recommendations
    recommendations = []

    if "credential_request" in detected_categories:
        recommendations.append(
            "Never share OTPs, passwords, PINs or banking details."
        )

    if "payment_request" in detected_categories:
        recommendations.append(
            "Verify the organisation independently before making any payment."
        )

    if "urgency" in detected_categories:
        recommendations.append(
            "Do not act under pressure. Verify the claim through an official channel."
        )

    if "suspicious_opportunity" in detected_categories:
        recommendations.append(
            "Check the opportunity on the organisation's official website."
        )

    if "contains_link" in detected_categories:
        recommendations.append(
            "Do not open unknown links. Use NIRVANA's URL scanner to investigate them."
        )

    if not recommendations:
        recommendations.append(
            "No obvious warning signs were detected. This does not guarantee that the message is safe."
        )

    return {
        "risk_level": risk_level,
        "risk_score": risk_score,
        "detected_categories": detected_categories,
        "reasons": detected_reasons,
        "recommendations": recommendations
    }
