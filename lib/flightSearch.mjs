const pad = n => String(n).padStart(2, "0");
const dateString = d => [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join("-");

export function flightSearch(today = new Date()) {
  // Start on the last day of the target month to handle dates like November 30.
  const departure = new Date(today.getFullYear(), today.getMonth()+4, 0, 12);
  departure.setDate(Math.min(today.getDate(), departure.getDate()));
  const inbound = new Date(departure);
  inbound.setDate(inbound.getDate()+8);
  const params = new URLSearchParams({
    from:"DXB", to:"MNL", adts:"1", yths:"0", chds:"0", infs:"0",
    depdates:dateString(departure), retdates:dateString(inbound),
    jtypes:"true", cabins:"Economy", airline:"all", promo:"",
    pax:JSON.stringify([{adults:["18"], youths:[], children:[], infants:[]}]),
    wfvrtp:"30", hbDestinationCode:"MNL"
  });
  return "https://www.worldpinoyflights.com/flight-results?" + params;
}
