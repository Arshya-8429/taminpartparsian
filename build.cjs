const esbuild=require(process.env.TPP_ESBUILD || 'esbuild'),fs=require('node:fs')
fs.mkdirSync('public/assets',{recursive:true})
esbuild.buildSync({entryPoints:['src/main.jsx'],outfile:'public/assets/bundle.js',bundle:true,jsx:'automatic',minify:true,target:['es2020'],legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}})
fs.copyFileSync('src/style.css','public/assets/style.css')
