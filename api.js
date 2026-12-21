'use strict';
// Homey authenticates these endpoints; no route is public.
module.exports={
 status:({homey})=>homey.app.getStatus(),
 configure:({homey,body})=>homey.app.configure(body),
 overview:({homey})=>homey.app.manage({action:'overview'}),
 dispatch:({homey,body})=>homey.app.manage(body)
};
