/* Token promo: a link out to the RIVL token's pump.fun page, for promotion only.
   The token has nothing to do with the game. Chips, buy-ins, prizes, ratings and rewards stay play money and never
   touch it, and nothing here reads or sends a wallet. Leave URL empty and every promo stays hidden.

   To switch it on, paste the token's pump.fun page into URL, for example https://pump.fun/coin/<contract address>.
   NAME is the token's ticker as it should read on the banner, for example '$RIVL'. */
(()=>{
  const TOKEN={
    URL:'https://pump.fun/coin/BqG1RofTiQwkdCdk7YBwXauesE2AhaDHjTenEQiapump',
    NAME:'$RIVL',
  };

  const ok=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)pump\.fun$/.test(x.hostname)}catch{return false}};
  if(!ok(TOKEN.URL))return;
  const name=String(TOKEN.NAME||'').trim().slice(0,20)||'THE RIVL TOKEN';
  const note='Not financial advice. The token is not part of RIVL gameplay: chips, buy-ins, prizes and ratings are play money and never involve it.';
  const link=(cls,text)=>{const a=document.createElement('a');a.className=cls;a.href=TOKEN.URL;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;return a};

  // Home: a slim banner under YOUR STATS / RECENT MATCHES.
  const home=document.getElementById('tokenPromoHome');
  if(home){
    home.querySelector('strong').textContent=name+' IS ON PUMP.FUN';
    home.querySelector('.tp-note').textContent=note;
    home.append(link('outline tp-link','VIEW ON PUMP.FUN ↗'));
    home.hidden=false;
  }
  // Support: the same link, next to the play-money notice.
  const support=document.getElementById('tokenPromoSupport');
  if(support){
    support.querySelector('h3').textContent=name;
    support.querySelector('.tp-note').textContent=note+' Crypto tokens are risky and can lose all their value. Only for ages 18+ where it is legal.';
    support.querySelector('.rivl-legal-links').append(link('outline','VIEW ON PUMP.FUN ↗'));
    support.hidden=false;
  }
})();
