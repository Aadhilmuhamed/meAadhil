// Provisional USD ranges and working days. Edit the service values here to set pricing.
export const rates = {
  "AI SaaS Development": [3000, 5000, 20, 30],
  "Web Development": [1000, 2000, 10, 15],
  "WordPress & WooCommerce Dev": [150, 150, 10, 10],
  "WordPress Redesign": [150, 150, 10, 10],
  "Website Migration": [200, 450, 2, 4],
  "Speed & SEO": [150, 400, 3, 3],
};

export function estimate(services) {
  const selected = [...new Set(services)].filter(key => Object.hasOwn(rates,key));
  if(!selected.length) return null;
  const [low,high,fast,slow] = selected.reduce((sum,key) =>
    sum.map((v,i)=>v+rates[key][i]), [0,0,0,0]);
  const usd = value => "$"+value.toLocaleString("en-US");
  return {
    budget: selected.some(key=>key.startsWith("WordPress")) ? "From "+usd(low) : usd(low)+"–"+usd(high),
    timeline: selected.length===1 && selected[0].startsWith("WordPress") ? "2 weeks" :
      (fast===slow ? fast : fast+"–"+slow)+" working days",
    note: selected.some(key=>key.startsWith("WordPress")) ? "Hosting and server costs are excluded. Final pricing depends on the scope." : "",
    low, fast
  };
}
