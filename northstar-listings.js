/* Rich, fictional records and reusable table pagination for the bid demo. */
function ensureRichSeed() {
  ensureOperations();
  if (ops().richSeedVersion === 1) return;
  const extraClasses=[
    [104,'KET 3B','Cambridge','2026-10-05','Giáo viên D'],
    [105,'PET 2A','Cambridge','2026-11-02','Giáo viên E'],
    [106,'IELTS 5.5','IELTS','2026-09-14','Giáo viên F'],
    [107,'IELTS 7.0','IELTS','2026-12-01','Giáo viên G'],
    [108,'Giao tiếp A1','Giao tiếp','2026-10-12','Giáo viên H'],
    [109,'Giao tiếp B1','Giao tiếp','2026-11-16','Giáo viên I'],
    [110,'Kèm riêng 01','Kèm 1:1','2026-12-03','Giáo viên J'],
    [111,'Kèm riêng 02','Kèm 1:1','2027-01-04','Giáo viên K']
  ];
  for(const [id,name,group,start,teacher] of extraClasses)
    if(!ops().classes.some(c=>c.id===id))ops().classes.push({id,name,group,start,teacher});
  const names=[
    ['Bảo An','Phạm Ngọc Mai',1],['Tuấn Kiệt','Đỗ Thanh Hà',1],['Ngọc Diệp','Nguyễn Thu Thảo',104],
    ['Đức Minh','Trần Hoàng Nam',104],['Hà My','Lê Phương Anh',104],['Thanh Tâm','Võ Minh Châu',2],
    ['Quang Huy','Bùi Đức Long',105],['Yến Nhi','Đặng Hồng Vân',105],['Mai Phương','Phan Huyền Trang',105],
    ['Bảo Ngọc','Ngô Thanh Tú',3],['Hoàng Long','Vũ Hải Yến',106],['Minh Khang','Phạm Hồng Phúc',106],
    ['Thảo Vy','Lương Ngọc Bình',107],['Gia Minh','Hoàng Quỳnh Hoa',107],['Phúc An','Đinh Thu Hà',108],
    ['Hải Đăng','Hồ Thanh Bình',108],['Mỹ Linh','Nguyễn Thị Hoa',109],['Trọng Nghĩa','Lê Minh Tâm',109],
    ['Thiên Ân','Trần Mai Ngọc',110],['Nhật Hạ','Phạm Thúy Hạnh',111]
  ];
  names.forEach(([name,parent,classId],i)=>{
    const id=201+i;if(ops().students.some(s=>s.id===id))return;
    ops().students.push({id,name,birth:`201${i%7}-${String(i%12+1).padStart(2,'0')}-${String(i%25+1).padStart(2,'0')}`,parent,
      phone:'0900000'+String(100+i),email:i%4===0?`phuhuynh${id}@example.com`:'',
      enrolled:`2026-${String(7+i%6).padStart(2,'0')}-${String(1+i%25).padStart(2,'0')}`,classId});
  });
  const expenses=[
    [101,'2026-11-18','Học liệu','Bộ đề luyện IELTS',890000],
    [102,'2026-11-22','Marketing','In tờ rơi tuyển sinh',420000],
    [103,'2026-11-29','Cơ sở vật chất','Bảo trì máy chiếu',750000],
    [104,'2026-12-01','Học liệu','Sách KET A2',540000],
    [105,'2026-12-03','Lương & thù lao','Thù lao trợ giảng',1600000],
    [106,'2026-12-06','Cơ sở vật chất','Vệ sinh phòng học',380000],
    [107,'2026-12-08','Marketing','Thiết kế banner khóa mới',500000],
    [108,'2026-12-10','Học liệu','Phiếu bài tập PET B1',270000],
    [109,'2026-12-12','Khác','Phí phần mềm vận hành',690000],
    [110,'2026-12-15','Cơ sở vật chất','Mua bảng viết lớp học',820000]
  ];
  for(const [id,date,category,description,amount] of expenses)
    if(!ops().expenses.some(x=>x.id===id))ops().expenses.push({id,date,category,description,amount,note:'Dữ liệu mẫu'});
  for(const [classId,date] of [[1,'2026-12-02'],[1,'2026-12-09'],[2,'2026-12-04'],[3,'2026-12-06'],[104,'2026-12-05'],[105,'2026-12-11'],[106,'2026-12-08'],[107,'2026-12-10']]) {
    if(ops().attendance.some(a=>a.classId===classId&&a.date===date))continue;
    const marks={};ops().students.filter(s=>s.classId===classId).forEach((s,i)=>marks[s.id]=i%4===0?'absent':'present');
    ops().attendance.push({classId,date,marks});
  }
  ops().richSeedVersion=1;save();
}
ensureRichSeed();
reportExamples.push(
  {id:'p5-1',parent:'Phạm Ngọc Mai',student:'Bảo An',course:'Cambridge · KET 2A',term:'Học phí tháng 12/2026',gross:2400000,discount:150000,paid:2250000,due:'2026-12-20',payments:[{amount:2250000,note:'Chuyển khoản · GD-BA-1205',at:'2026-12-05T09:10:00+07:00'}]},
  {id:'p6-1',parent:'Lê Phương Anh',student:'Ngọc Diệp',course:'Cambridge · KET 3B',term:'Học phí tháng 12/2026',gross:2600000,discount:0,paid:1300000,due:'2026-12-22',payments:[{amount:1300000,note:'Tiền mặt · PT-ND-1206',at:'2026-12-06T14:10:00+07:00'}]},
  {id:'p7-1',parent:'Võ Minh Châu',student:'Thanh Tâm',course:'Cambridge · PET 1B',term:'Học phí tháng 12/2026',gross:2800000,discount:250000,paid:0,due:'2026-12-24',payments:[]},
  {id:'p8-1',parent:'Bùi Đức Long',student:'Quang Huy',course:'Cambridge · PET 2A',term:'Học phí tháng 12/2026',gross:2900000,discount:0,paid:2900000,due:'2026-12-19',payments:[{amount:2900000,note:'Chuyển khoản · GD-QH-1207',at:'2026-12-07T10:00:00+07:00'}]},
  {id:'p9-1',parent:'Ngô Thanh Tú',student:'Bảo Ngọc',course:'IELTS · IELTS 6.0',term:'Học phí tháng 12/2026',gross:3600000,discount:300000,paid:1600000,due:'2026-12-25',payments:[{amount:1600000,note:'Chuyển khoản · GD-BN-1208',at:'2026-12-08T11:00:00+07:00'}]},
  {id:'p10-1',parent:'Vũ Hải Yến',student:'Hoàng Long',course:'IELTS · IELTS 5.5',term:'Học phí tháng 12/2026',gross:3400000,discount:0,paid:0,due:'2026-12-25',payments:[]},
  {id:'p11-1',parent:'Đinh Thu Hà',student:'Phúc An',course:'Giao tiếp · A1',term:'Học phí tháng 12/2026',gross:2100000,discount:100000,paid:2000000,due:'2026-12-18',payments:[{amount:2000000,note:'Chuyển khoản · GD-PA-1210',at:'2026-12-10T08:30:00+07:00'}]},
  {id:'p12-1',parent:'Trần Mai Ngọc',student:'Thiên Ân',course:'Kèm 1:1 · Kèm riêng 01',term:'Học phí tháng 12/2026',gross:4200000,discount:0,paid:2100000,due:'2026-12-28',payments:[{amount:2100000,note:'Tiền mặt · PT-TA-1212',at:'2026-12-12T16:20:00+07:00'}]}
);
const listingConfig={
  admissions:{filterIndex:6,filterLabel:'Lọc lớp',search:'Tìm học viên hoặc phụ huynh'},
  classes:{filterIndex:1,filterLabel:'Nhóm lớp',search:'Tìm lớp hoặc giáo viên'},
  expenses:{filterIndex:1,filterLabel:'Nhóm chi',search:'Tìm nội dung hoặc chứng từ'},
  financeReport:{filterIndex:null,search:null}
};
const listingState={};
function listState(key){return listingState[key] ||= {page:1,size:5,query:'',filter:''};}
function configureList(key){
  const config=listingConfig[key],table=document.querySelector('#app .table-card table');
  if(!config||!table)return;
  const st=listState(key),all=[...table.querySelectorAll('tbody tr')];
  const toolbar=document.createElement('div');toolbar.className='ops-list-toolbar';
  if(config.search){
    const input=document.createElement('input');input.className='input';input.type='search';input.placeholder=config.search;input.setAttribute('aria-label',config.search);input.value=st.query;
    input.oninput=()=>{st.query=input.value.trim().toLocaleLowerCase('vi-VN');st.page=1;updateList(key)};toolbar.append(input);
  }
  if(config.filterIndex!==null){
    const select=document.createElement('select');select.setAttribute('aria-label',config.filterLabel);
    const choices=[...new Set(all.map(r=>r.cells[config.filterIndex]?.textContent.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
    select.innerHTML='<option value="">'+config.filterLabel+': tất cả</option>'+choices.map(x=>`<option value="${safe(x)}">${safe(x)}</option>`).join('');
    select.value=st.filter;select.onchange=()=>{st.filter=select.value;st.page=1;updateList(key)};toolbar.append(select);
  }
  const size=document.createElement('select');size.setAttribute('aria-label','Số dòng mỗi trang');
  size.innerHTML='<option value="5">5 dòng</option><option value="10">10 dòng</option><option value="20">20 dòng</option>';
  size.value=String(st.size);size.onchange=()=>{st.size=Number(size.value);st.page=1;updateList(key)};toolbar.append(size);
  table.closest('.table-card').before(toolbar);
  const foot=document.createElement('div');foot.className='ops-list-footer';table.closest('.table-card').after(foot);
  updateList(key);
}
function updateList(key){
  const config=listingConfig[key],st=listState(key),table=document.querySelector('#app .table-card table'),foot=document.querySelector('.ops-list-footer');
  if(!table||!foot)return;
  const all=[...table.querySelectorAll('tbody tr')];
  const placeholders=all.filter(row=>row.cells.length===1&&row.textContent.includes('Không có khoản thu phù hợp'));
  const matching=all.filter(row=>!placeholders.includes(row)).filter(row=>{
    const text=row.textContent.toLocaleLowerCase('vi-VN');
    return (!st.query||text.includes(st.query))&&(!st.filter||row.cells[config.filterIndex]?.textContent.trim()===st.filter);
  });
  const pages=Math.max(1,Math.ceil(matching.length/st.size));st.page=Math.min(st.page,pages);
  const start=(st.page-1)*st.size,visible=new Set(matching.slice(start,start+st.size));
  all.forEach(row=>row.style.display=placeholders.includes(row)?(matching.length?'none':''):(visible.has(row)?'':'none'));
  const summary=`Hiển thị ${matching.length?start+1:0}–${Math.min(start+st.size,matching.length)} / ${matching.length} bản ghi`;
  foot.innerHTML=`<span>${summary}</span><div class="ops-list-pages"><button type="button" data-page="prev" ${st.page===1?'disabled':''}>‹ Trước</button><span>Trang ${st.page} / ${pages}</span><button type="button" data-page="next" ${st.page===pages?'disabled':''}>Sau ›</button></div>`;
  foot.querySelector('[data-page="prev"]').onclick=()=>{if(st.page>1){st.page--;updateList(key)}};
  foot.querySelector('[data-page="next"]').onclick=()=>{if(st.page<pages){st.page++;updateList(key)}};
}
const listStyle=document.createElement('style');
listStyle.textContent=`.ops-list-toolbar,.ops-list-footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0}.ops-list-toolbar .input{min-width:220px;flex:1}.ops-list-footer{justify-content:space-between;color:#718096;font-size:12px}.ops-list-pages{display:flex;align-items:center;gap:10px}.ops-list-pages button{border:1px solid #dce4ef;border-radius:8px;background:white;color:#405071;padding:8px 10px}.ops-list-pages button:disabled{opacity:.45;cursor:not-allowed}`;
document.head.append(listStyle);
const renderBeforeListings=render;
render=function(){ensureRichSeed();renderBeforeListings();configureList(page)};
render();
