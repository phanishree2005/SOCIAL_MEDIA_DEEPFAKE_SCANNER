"""Social Analysis and Alerts APIs"""

from fastapi import APIRouter, Depends
from app.core.security import get_current_user
import uuid, random
from datetime import datetime

router = APIRouter()


# Generate realistic stable nodes
STABLE_NODES = []
STABLE_EDGES = []
platforms = ["Twitter", "Instagram", "Facebook", "TikTok"]
for i in range(12):
    STABLE_NODES.append({
        "id": f"node_{i}",
        "type": "account",
        "platform": platforms[i % 4],
        "name": ["@elonmusk_real", "@crypto_guru99", "@news_daily", "@truth_seeker", "@viral_vids", "@finance_bro", "@celeb_gossip", "@tech_insider", "@politics_now", "@random_bot_1", "@fake_news_net", "@meme_lord"][i],
        "followers": [12000000, 504000, 32000, 8000, 950000, 45000, 300, 150000, 500, 20000, 600000, 75000][i],
        "is_bot": i in [9, 10, 8],
        "trust_score": [12, 85, 45, 60, 92, 50, 5, 88, 10, 70, 95, 80][i],
        "shares": [15000, 800, 200, 450, 9500, 120, 50, 400, 8400, 300, 9000, 2500][i]
    })

for i in range(1, len(STABLE_NODES)):
    STABLE_EDGES.append({
        "source": f"node_{i // 2}",
        "target": f"node_{i}",
        "weight": 50 + (i * 5),
        "timestamp": datetime.utcnow().isoformat()
    })

@router.get("/graph/{scan_id}")
async def get_propagation_graph(scan_id: str, current_user: dict = Depends(get_current_user)):
    """Get social propagation graph for a scan"""
    return {
        "scan_id": scan_id,
        "nodes": STABLE_NODES,
        "edges": STABLE_EDGES,
        "stats": {
            "total_shares": sum(n["shares"] for n in STABLE_NODES),
            "total_reach": sum(n["followers"] for n in STABLE_NODES),
            "bot_accounts": sum(1 for n in STABLE_NODES if n["is_bot"]),
            "virality_score": 85.4,
            "platforms_affected": list(set(n["platform"] for n in STABLE_NODES))
        }
    }



# Persistent realistic mock data
TRENDING_ITEMS = [
    {
        "id": "trk-001",
        "category": "Politics - AI Gen Video",
        "platform": "Twitter/X",
        "confidence": 98.4,
        "shares": 401135,
        "reach": 18560000,
        "velocity": 8.4,
        "detected_at": datetime.utcnow().isoformat()
    },
    {
        "id": "trk-002",
        "category": "CEO Extortion - Voice Clone",
        "platform": "YouTube",
        "confidence": 92.1,
        "shares": 322014,
        "reach": 3982000,
        "velocity": 6.2,
        "detected_at": datetime.utcnow().isoformat()
    },
    {
        "id": "trk-003",
        "category": "Celebrity - Face Swap",
        "platform": "Instagram",
        "confidence": 94.9,
        "shares": 228162,
        "reach": 1747000,
        "velocity": 5.8,
        "detected_at": datetime.utcnow().isoformat()
    },
    {
        "id": "trk-004",
        "category": "Crypto Scam - Deepfake Streams",
        "platform": "TikTok",
        "confidence": 88.5,
        "shares": 142840,
        "reach": 2322000,
        "velocity": 4.1,
        "detected_at": datetime.utcnow().isoformat()
    },
    {
        "id": "trk-005",
        "category": "War Footage - Disinformation",
        "platform": "Facebook",
        "confidence": 81.6,
        "shares": 96957,
        "reach": 792000,
        "velocity": 9.3,
        "detected_at": datetime.utcnow().isoformat()
    }
]

@router.get("/trending-fake")
async def get_trending_fake_content(current_user: dict = Depends(get_current_user)):
    """Get trending fake content across platforms"""
    return {"trending": TRENDING_ITEMS}
