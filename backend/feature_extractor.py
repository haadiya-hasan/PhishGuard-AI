# PhishGuard AI - URL Feature Extraction

import re
import ipaddress

from urllib.parse import urlsplit
from backend.config import MAX_URL_LENGTH


# ==========================================
# URL Normalization and Validation
# ==========================================

def normalize_url(url):

    url = str(url).strip()

    if not url or re.search(r"\s", url):
        return None

    if len(url) > MAX_URL_LENGTH:
        return None

    # Add HTTPS if no protocol is provided

    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", url):
        url = "https://" + url

    try:

        parsed = urlsplit(url)

        # Accept only HTTP and HTTPS

        if parsed.scheme not in ["http", "https"]:
            return None

        if not parsed.hostname:
            return None

        # Reject URLs containing credentials

        if parsed.username or parsed.password:
            return None

        # Validate port number

        _ = parsed.port

        return parsed.geturl()

    except ValueError:

        return None


# ==========================================
# URL Feature Extraction
# ==========================================

def extract_url_features(url):

    url = normalize_url(url)

    if url is None:
        raise ValueError("Invalid URL")

    parsed = urlsplit(url)

    hostname = parsed.hostname
    path = parsed.path

    # Detect IP address

    try:
        ipaddress.ip_address(hostname)
        has_ip = 1

    except ValueError:
        has_ip = 0

    # Count numerical characters

    url_digits = sum(char.isdigit() for char in url)

    host_digits = sum(char.isdigit() for char in hostname)

    # Extract all 27 features

    features = {

        "length_url": len(url),

        "length_hostname": len(hostname),

        "length_path": len(path),

        "ip": has_ip,

        "nb_dots": url.count("."),

        "nb_hyphens": url.count("-"),

        "nb_at": url.count("@"),

        "nb_qm": url.count("?"),

        "nb_and": url.count("&"),

        "nb_eq": url.count("="),

        "nb_underscore": url.count("_"),

        "nb_percent": url.count("%"),

        "nb_slash": url.count("/"),

        "nb_colon": url.count(":"),

        "nb_comma": url.count(","),

        "nb_semicolumn": url.count(";"),

        "nb_dollar": url.count("$"),

        "nb_space": url.count(" "),

        "nb_www": int(hostname.startswith("www.")),

        "has_https": int(parsed.scheme == "https"),

        "punycode": int(
            any(
                part.startswith("xn--")
                for part in hostname.split(".")
            )
        ),

        "port": int(parsed.port is not None),

        "ratio_digits_url": url_digits / len(url),

        "ratio_digits_host": host_digits / len(hostname),

        "nb_hostname_dots": hostname.count("."),

        "length_query": len(parsed.query),

        "has_fragment": int(bool(parsed.fragment))

    }

    return features