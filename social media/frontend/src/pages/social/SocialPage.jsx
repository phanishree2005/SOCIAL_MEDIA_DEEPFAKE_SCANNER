import { useState, useEffect } from 'react';
import { socialAPI } from '../../api/client';
import { Share2, Users, TrendingUp, Bot, Globe } from 'lucide-react';

function generateGraph() {
  const platforms = ['Twitter', 'Instagram', 'Facebook', 'TikTok'];
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: `node_${i}`,
    platform: platforms[Math.floor(Math.random() * platforms.length)],
    name: `@user_${Math.floor(Math.random() * 9000) + 1000}`,
    followers: Math.floor(Math.random() * 500000) + 100,
    is_bot: Math.random() < 0.3,
    trust_score: +(Math.random() * 75 + 20).toFixed(1),
    shares: Math.floor(Math.random() * 1000) + 1,
    x: Math.random() * 600 + 50,
    y: Math.random() * 350 + 50,
  }));
  const edges = [];
  for (let i = 1; i < nodes.length; i++) {
    edges.push({ source: Math.floor(Math.random() * i), target: i, weight: Math.floor(Math.random() * 100) + 1 });
  }
  return { nodes, edges };
}

const PLATFORM_COLORS = { Twitter: '#1DA1F2', Instagram: '#E1306C', Facebook: '#4267B2', TikTok: '#69C9D0' };

export default function SocialPage() {
  const [graph, setGraph] = useState(null);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([
      socialAPI.getPropagationGraph('demo-scan-id').catch(() => null),
      socialAPI.getTrendingFake().catch(() => null),
    ]).then(([g, t]) => {
      let finalGraph;
      if (g && g.nodes) {
        // give API nodes coordinates
        const nodes = g.nodes.map((n, i) => ({ 
          ...n, 
          x: 50 + (i % 4) * 150 + Math.random()*50, 
          y: 50 + Math.floor(i / 4) * 100 + Math.random()*50 
        }));
        // fix edges format to use index instead of string ID
        const edges = g.edges.map(e => ({
          ...e,
          source: nodes.findIndex(n => n.id === e.source),
          target: nodes.findIndex(n => n.id === e.target)
        }));
        finalGraph = { ...g, nodes, edges };
      } else {
        const generated = generateGraph();
        finalGraph = { 
          ...generated, 
          stats: {
            total_shares: generated.nodes.reduce((a, n) => a + n.shares, 0),
            total_reach: generated.nodes.reduce((a, n) => a + n.followers, 0),
            bot_accounts: generated.nodes.filter(n => n.is_bot).length,
            virality_score: +(Math.random() * 60 + 30).toFixed(1),
            platforms_affected: ['Twitter', 'Instagram', 'Facebook', 'TikTok'],
          }
        };
      }
      setGraph(finalGraph);
      setTrending(t?.trending || Array.from({ length: 8 }, (_, i) => ({
        id: crypto.randomUUID(),
        category: ['Politics', 'Celebrity', 'Science', 'Sports', 'Technology'][i % 5],
        platform: ['Twitter/X', 'Instagram', 'YouTube', 'TikTok'][i % 4],
        confidence: +(Math.random() * 25 + 72).toFixed(1),
        shares: Math.floor(Math.random() * 500000) + 1000,
        reach: Math.floor(Math.random() * 5000000) + 10000,
      })));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Building social graph...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h1 className="page-title">Social Propagation Analysis</h1>
      <p className="page-subtitle">Track deepfake content spread across social networks</p>

      {/* Stats Bar */}
      {graph?.stats && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {[
            { label: 'Total Shares', value: graph.stats.total_shares?.toLocaleString(), icon: Share2, color: 'var(--cyan)' },
            { label: 'Total Reach', value: `${(graph.stats.total_reach / 1000).toFixed(0)}K accounts`, icon: Users, color: 'var(--purple)' },
            { label: 'Bot Accounts', value: graph.stats.bot_accounts, icon: Bot, color: 'var(--red)' },
            { label: 'Virality Score', value: `${graph.stats.virality_score}/100`, icon: TrendingUp, color: 'var(--orange)' },
            { label: 'Platforms', value: graph.stats.platforms_affected?.length, icon: Globe, color: 'var(--green)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card-sm" style={{ flex: 1, minWidth: '140px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Icon size={14} style={{ color }} />
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color, fontFamily: 'JetBrains Mono' }}>{value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Network Graph (SVG visualization) */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Share2 size={16} style={{ color: 'var(--cyan)' }} />
            Propagation Network
          </h3>
          <div style={{ background: 'var(--bg-glass)', borderRadius: '10px', overflow: 'hidden' }}>
            <svg width="100%" viewBox="0 0 700 450" style={{ cursor: 'default' }}>
              {/* Edges */}
              {graph?.edges?.map((e, i) => {
                const src = graph.nodes[e.source];
                const tgt = graph.nodes[e.target];
                if (!src || !tgt) return null;
                return (
                  <line
                    key={i}
                    x1={src.x} y1={src.y}
                    x2={tgt.x} y2={tgt.y}
                    stroke="rgba(0,217,255,0.15)"
                    strokeWidth={Math.max(1, e.weight / 30)}
                  />
                );
              })}
              {/* Nodes */}
              {graph?.nodes?.map((node) => {
                const color = PLATFORM_COLORS[node.platform] || '#8892A4';
                const r = Math.max(10, Math.min(24, node.followers / 20000));
                return (
                  <g key={node.id} style={{ cursor: 'pointer', pointerEvents: 'all' }}>
                    {node.is_bot && (
                      <circle cx={node.x} cy={node.y} r={r + 5} fill="none" stroke="var(--red)" strokeWidth="1" strokeDasharray="4 2" opacity={0.5} pointerEvents="none" />
                    )}
                    <circle
                      cx={node.x} cy={node.y} r={Math.max(15, r)}
                      fill={color}
                      opacity={selected?.id === node.id ? 1 : 0.7}
                      style={{ filter: `drop-shadow(0 0 ${selected?.id === node.id ? 8 : 4}px ${color})`, pointerEvents: 'all' }}
                      onClick={() => setSelected(node)}
                    />
                    <text x={node.x} y={node.y + r + 14} textAnchor="middle"
                      fill="#8892A4" fontSize="9" fontFamily="JetBrains Mono" pointerEvents="none">
                      {node.name.slice(0, 12)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
            {Object.entries(PLATFORM_COLORS).map(([p, color]) => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
                {p}
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', border: '1px dashed var(--red)' }} />
              Bot Account
            </div>
          </div>
        </div>

        {/* Node Details + Trending */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Selected Node */}
          {selected ? (
            <div className="glass-card" style={{ border: `1px solid ${PLATFORM_COLORS[selected.platform] || 'var(--border)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3>Node Details</h3>
                <button className="btn btn-sm btn-secondary" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { label: 'Account', value: selected.name },
                  { label: 'Platform', value: selected.platform },
                  { label: 'Followers', value: selected.followers.toLocaleString() },
                  { label: 'Shares', value: selected.shares.toLocaleString() },
                  { label: 'Trust Score', value: `${selected.trust_score}/100` },
                  { label: 'Bot Account', value: selected.is_bot ? '⚠️ YES' : '✅ NO' },
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: 'var(--bg-glass)', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '3px', textTransform: 'uppercase' }}>{label}</div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-card-sm" style={{ textAlign: 'center', padding: '20px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>👆</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Click a node to view account details</p>
            </div>
          )}

          {/* Trending Fake Content */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={16} style={{ color: 'var(--orange)' }} />
              Trending Fake Content
            </h3>
            {trending.slice(0, 6).map(item => (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '3px' }}>
                    {item.category} · {item.platform}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {(item.reach / 1000).toFixed(0)}K reach · {item.shares.toLocaleString()} shares
                  </div>
                </div>
                <div style={{
                  fontSize: '13px', fontWeight: 800, color: 'var(--red)',
                  fontFamily: 'JetBrains Mono', flexShrink: 0
                }}>
                  {item.confidence}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
