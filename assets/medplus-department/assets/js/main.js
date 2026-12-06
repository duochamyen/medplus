(async function(app){
  try {
    const {site,items,sectionBodies}=await app.loadConfiguration();
    app.applyConfiguration(site,items);
    app.initializeOrbit(site,items,sectionBodies);
    window.medplusDepartmentFrame.ready();
  } catch(error) {
    console.error('Department setup failed:',error);
    const status=document.querySelector('#startup-status');
    status.hidden=false;
    status.textContent='Chưa tải được phần giới thiệu. Vui lòng đóng và mở lại.';
    window.medplusDepartmentFrame.error();
  }
})((window.Portfolio ||= {}));
