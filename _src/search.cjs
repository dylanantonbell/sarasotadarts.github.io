const venues=require('./venues.json');
const coordinates=require('./locations.cjs');
const photos=require('../gallery-data.json');

function searchData({key,title,desc,url,site,group,links}) {
  const brand='Sarasota Darts';
  const website=site+'#website',org=site+'#organization';
  const graph=[];
  if(key==='index') {
    graph.push({
      '@type':'WebSite','@id':website,name:brand,url:site,inLanguage:'en-US',
      publisher:{'@id':org}
    },{
      '@type':'Organization','@id':org,name:brand,url:site,
      description:'A community guide to darts in Sarasota and along Florida’s Gulf Coast.',
      logo:{'@type':'ImageObject',url:site+'img/logos/sarasota-darts.png',width:512,height:512},
      sameAs:[group]
    });
  }
  const page={
    '@type':({contact:'ContactPage',gallery:'ImageGallery',bars:'CollectionPage'})[key]||'WebPage',
    '@id':url+'#webpage',url,name:title,description:desc,inLanguage:'en-US',
    isPartOf:{'@id':website},about:{'@type':'Thing',name:'Darts in Sarasota, Florida'}
  };
  if(key!=='index') {
    page.breadcrumb={'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:brand,item:site},
      {'@type':'ListItem',position:2,name:links[key],item:url}
    ]};
  }
  const primary={
    index:'img/bullseye.webp',learn:'img/venues/ice-house-players.webp',events:'img/blind-draws/fanaticssofttip.png',
    bars:photos.find(p=>p.venue==='post-266' && p.cover)?.image,
    blinddraws:photos.find(p=>p.venue==='ice-house' && p.cover)?.image,
    leagues:'img/state-team/tdls-2024-state-team-champions.png',
    gallery:'img/state-team/tdls-states-2023.jpg'
  }[key];
  if(primary)page.primaryImageOfPage={'@type':'ImageObject',url:site+primary};
  if(key==='bars'){
    const ordered=[...venues].sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
    page.mainEntity={
      '@type':'ItemList',name:'Dart venues in the Sarasota area',numberOfItems:ordered.length,
      itemListElement:ordered.map((p,i)=>{
        const boards=[p.steel&&`${p.steel} steel-tip`,p.soft&&`${p.soft} soft-tip`].filter(Boolean).join(' and ');
        return {
          '@type':'ListItem',position:i+1,item:{
            '@type':'Place',name:p.name,url:url+'#'+p.id,telephone:'+1'+p.phone.replaceAll('-',''),
            geo:{'@type':'GeoCoordinates',latitude:coordinates[p.id][0],longitude:coordinates[p.id][1]},
            description:`${boards} dartboards.`,image:site+photos.find(img=>img.venue===p.id&&img.cover).image,
            address:{'@type':'PostalAddress',streetAddress:p.street,addressLocality:p.city,addressRegion:'FL',postalCode:p.zip,addressCountry:'US'}
          }
        };
      })
    };
  }
  graph.push(page);
  const json=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

module.exports={searchData};
