export const formatNaira=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
export const formatNumber=n=>new Intl.NumberFormat('en-NG').format(n);
