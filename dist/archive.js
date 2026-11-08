(() => {
 const search=document.getElementById('repo-search'),language=document.getElementById('repo-language');
 const rows=[...document.querySelectorAll('.repo-row')];
 function filter(){let count=0;const query=search.value.trim().toLowerCase();for(const row of rows){const show=row.dataset.search.includes(query)&&(!language.value||row.dataset.language===language.value);row.hidden=!show;if(show)count++;}document.getElementById('repo-count').textContent=`Showing ${count} of ${rows.length} public repositories`;document.getElementById('repo-empty').hidden=count!==0;}
 search.addEventListener('input',filter);language.addEventListener('change',filter);
})();
