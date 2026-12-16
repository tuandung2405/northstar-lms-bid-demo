/* Northstar operations demo: data lives in this browser session. */
function todayLocal() { return new Date().toLocaleDateString('sv-SE'); }
function ensureOperations() {
  if (!state.operations) {
    state.operations = {
      students: [
        {id:1,name:'Minh Anh',birth:'2014-04-18',parent:'Nguyễn Hà',phone:'0900000001',email:'phuhuynh@example.com',enrolled:'2026-09-01',classId:1},
        {id:2,name:'Gia Hân',birth:'2014-07-12',parent:'Trần Hương',phone:'0900000002',email:'',enrolled:'2026-09-05',classId:1},
        {id:3,name:'Gia Bảo',birth:'2012-06-10',parent:'Trần Thu Lan',phone:'0900000003',email:'',enrolled:'2026-08-20',classId:2},
        {id:4,name:'Khánh Linh',birth:'2008-11-02',parent:'Lê Minh Phúc',phone:'0900000004',email:'',enrolled:'2026-07-15',classId:3}
      ],
      classes: [
        {id:1,name:'KET 2A',group:'Cambridge',start:'2026-09-10',teacher:'Giáo viên A'},
        {id:2,name:'PET 1B',group:'Cambridge',start:'2026-09-05',teacher:'Giáo viên B'},
        {id:3,name:'IELTS 6.0',group:'IELTS',start:'2026-08-01',teacher:'Giáo viên C'}
      ],
      attendance: [],
      expenses: [
        {id:11,date:'2026-12-02',category:'Học liệu',description:'Sách bài tập Cambridge',amount:650000,note:'Dữ liệu mẫu'},
        {id:12,date:'2026-12-05',category:'Cơ sở vật chất',description:'Văn phòng phẩm lớp học',amount:320000,note:'Dữ liệu mẫu'}
      ],
      zaloOutbox: [],
      audit: []
    };
    save();
  }
}
ensureOperations();
const ops = () => state.operations;
const classById = id => ops().classes.find(c => c.id === Number(id));
const className = id => classById(id)?.name || 'Chưa xếp lớp';
const opsAudit = (action, detail) => {
  ops().audit.push({at:new Date().toISOString(),actor:currentAccount()?.email || 'demo',action,detail});
  save();
};
const opsClassOptions = (selected='') => ops().classes.map(c => `<option value="${c.id}" ${Number(selected)===c.id?'selected':''}>${safe(c.name)} · ${safe(c.group)}</option>`).join('');
const opsTabs = active => `<div class="steps"><button class="step ${active==='students'?'on':''}" onclick="go('admissions')">Học viên</button><button class="step ${active==='classes'?'on':''}" onclick="go('classes')">Lớp học</button><button class="step ${active==='attendance'?'on':''}" onclick="go('attendance')">Điểm danh</button></div>`;

views.admissions = () => title('Tuyển sinh · Học viên','Hồ sơ học viên và phụ huynh trong phiên demo') + opsTabs('students') +
  `<div class="card form-card"><h2>Ghi danh học viên</h2><div class="form-grid">
    <label class="field">Họ tên học viên<input id="ops-student-name" maxlength="100" required></label>
    <label class="field">Ngày sinh<input id="ops-student-birth" type="date" required></label>
    <label class="field">Tên phụ huynh<input id="ops-parent-name" maxlength="100" required></label>
    <label class="field">Số điện thoại<input id="ops-parent-phone" inputmode="tel" maxlength="15" placeholder="09xxxxxxxx" required></label>
    <label class="field">Email phụ huynh (không bắt buộc)<input id="ops-parent-email" type="email" maxlength="150"></label>
    <label class="field">Ngày ghi danh<input id="ops-enrolled" type="date" value="${todayLocal()}" required></label>
    <label class="field">Xếp vào lớp<select id="ops-student-class"><option value="">Chưa xếp lớp</option>${opsClassOptions()}</select></label>
    </div><button class="btn" onclick="createStudent()">Lưu học viên</button></div>
  <div class="section card table-card"><table><thead><tr><th>Học viên</th><th>Ngày sinh</th><th>Phụ huynh</th><th>Điện thoại</th><th>Email</th><th>Ngày ghi danh</th><th>Lớp</th></tr></thead><tbody>${ops().students.map(s=>`<tr><td><strong>${safe(s.name)}</strong></td><td>${safe(s.birth)}</td><td>${safe(s.parent)}</td><td>${safe(s.phone)}</td><td>${safe(s.email||'—')}</td><td>${safe(s.enrolled)}</td><td>${safe(className(s.classId))}</td></tr>`).join('')}</tbody></table></div>`;

function createStudent() {
  const name=el('ops-student-name').value.trim(),birth=el('ops-student-birth').value,parent=el('ops-parent-name').value.trim();
  const phone=el('ops-parent-phone').value.replace(/\s/g,''),email=el('ops-parent-email').value.trim().toLowerCase();
  const enrolled=el('ops-enrolled').value,classId=Number(el('ops-student-class').value)||null;
  if(name.length<2||parent.length<2||!birth||!enrolled||birth>=todayLocal()||enrolled<birth) return toast('Kiểm tra họ tên và ngày sinh/ghi danh');
  if(!/^(?:\+84|0)\d{9,10}$/.test(phone)) return toast('Số điện thoại phụ huynh không hợp lệ');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Email phụ huynh không hợp lệ');
  ops().students.unshift({id:Date.now(),name,birth,parent,phone,email,enrolled,classId});
  if(typeof listingState!=='undefined')listingState.admissions={page:1,size:listingState.admissions?.size||5,query:'',filter:''};
  opsAudit('Ghi danh học viên',name+' · '+parent+' · '+className(classId));render();toast('Đã lưu hồ sơ '+name);
}

views.classes = () => title('Lớp học','Tạo lớp, xếp học viên và gửi báo cáo học tập',`<button class="btn" onclick="go('attendance')">Mở điểm danh →</button>`) + opsTabs('classes') +
  `<div class="card form-card"><h2>Tạo lớp mới</h2><div class="form-grid">
  <label class="field">Tên lớp<input id="ops-class-name" maxlength="80" placeholder="IELTS 6.5A"></label>
  <label class="field">Nhóm lớp<select id="ops-class-group"><option>Kèm 1:1</option><option>Cambridge</option><option>IELTS</option><option>Giao tiếp</option><option>Khác</option></select></label>
  <label class="field">Ngày khai giảng<input id="ops-class-start" type="date"></label>
  <label class="field">Giáo viên<input id="ops-class-teacher" maxlength="100" placeholder="Tên giáo viên"></label>
  </div><button class="btn" onclick="createClass()">Tạo lớp</button></div>
  <div class="section card table-card"><table><thead><tr><th>Lớp</th><th>Nhóm</th><th>Ngày khai giảng</th><th>Giáo viên</th><th>Học viên</th><th>Thao tác</th></tr></thead><tbody>${ops().classes.map(c=>`<tr><td><strong>${safe(c.name)}</strong></td><td>${safe(c.group)}</td><td>${safe(c.start)}</td><td>${safe(c.teacher)}</td><td>${ops().students.filter(s=>s.classId===c.id).length}</td><td><button class="link" onclick="openAttendance(${c.id})">Điểm danh</button></td></tr>`).join('')}</tbody></table></div>
  <div class="section card form-card"><h2>Báo cáo học tập cho từng phụ huynh qua Zalo</h2><p class="sub" style="margin:10px 0 16px">Chọn học viên để xem nội dung cá nhân hóa và lưu vào hộp thư Zalo demo.</p>
  <label class="field">Học viên<select id="ops-report-student" onchange="previewLearningReport()"><option value="">Chọn học viên</option>${ops().students.filter(s=>s.classId).map(s=>`<option value="${s.id}">${safe(s.name)} · ${safe(className(s.classId))} · PH: ${safe(s.parent)}</option>`).join('')}</select></label>
  <div id="ops-report-preview" class="notice">Chọn học viên để xem báo cáo.</div>
  <button class="btn" onclick="queueZaloLearningReport()">Lưu báo cáo vào Zalo demo</button>
  <p class="sub" style="margin-top:12px">Bản public chưa kết nối Zalo OA; thao tác này lưu bản xem trước trong phiên, không gửi tin thật.</p></div>
  <div class="section card form-card"><h2>Hộp thư Zalo demo</h2>${ops().zaloOutbox.length?ops().zaloOutbox.slice().reverse().map(m=>`<div class="question"><strong>${safe(m.student)} · PH ${safe(m.parent)}</strong><p class="sub">${safe(m.phone)} · ${new Date(m.at).toLocaleString('vi-VN')} · Chờ kết nối OA</p><p style="white-space:pre-wrap">${safe(m.message)}</p></div>`).join(''):'<p class="sub" style="margin-top:12px">Chưa có báo cáo nào.</p>'}</div>`;

function createClass() {
  const name=el('ops-class-name').value.trim(),group=el('ops-class-group').value,start=el('ops-class-start').value,teacher=el('ops-class-teacher').value.trim();
  if(name.length<3||teacher.length<2||!start||ops().classes.some(c=>c.name.toLocaleLowerCase('vi-VN')===name.toLocaleLowerCase('vi-VN'))) return toast('Nhập đủ thông tin và tên lớp không trùng');
  ops().classes.unshift({id:Date.now(),name,group,start,teacher});
  if(typeof listingState!=='undefined')listingState.classes={page:1,size:listingState.classes?.size||5,query:'',filter:''};
  opsAudit('Tạo lớp',name+' · '+group+' · '+teacher);render();toast('Đã tạo lớp '+name);
}
let attendanceClassId=1,attendanceDate=todayLocal();
function openAttendance(id){attendanceClassId=Number(id);go('attendance')}
function chooseAttendance(){attendanceClassId=Number(el('ops-attendance-class').value);attendanceDate=el('ops-attendance-date').value;render()}
views.attendance=()=> {
  const students=ops().students.filter(s=>s.classId===attendanceClassId),existing=ops().attendance.find(a=>a.classId===attendanceClassId&&a.date===attendanceDate);
  return title('Điểm danh','Ghi nhận đi học hoặc vắng theo lớp và ngày')+opsTabs('attendance')+
  `<div class="card form-card"><div class="form-grid"><label class="field">Lớp<select id="ops-attendance-class" onchange="chooseAttendance()">${opsClassOptions(attendanceClassId)}</select></label><label class="field">Ngày học<input id="ops-attendance-date" type="date" value="${attendanceDate}" onchange="chooseAttendance()"></label></div>
  <div class="card table-card"><table><thead><tr><th>Học viên</th><th>Phụ huynh</th><th>Trạng thái</th></tr></thead><tbody>${students.map(s=>{const status=existing?.marks[s.id]||'present';return `<tr><td>${safe(s.name)}</td><td>${safe(s.parent)}</td><td><label><input type="radio" name="attendance-${s.id}" value="present" ${status==='present'?'checked':''}> Có mặt</label>　<label><input type="radio" name="attendance-${s.id}" value="absent" ${status==='absent'?'checked':''}> Vắng</label></td></tr>`}).join('')||'<tr><td colspan="3">Lớp chưa có học viên. Ghi danh và xếp lớp ở Tuyển sinh.</td></tr>'}</tbody></table></div>
  <button class="btn" style="margin-top:18px" onclick="saveAttendance()" ${students.length?'':'disabled'}>Lưu điểm danh</button></div>
  <div class="section card form-card"><h2>Lịch sử điểm danh</h2>${ops().attendance.slice().reverse().map(a=>`<div class="question"><strong>${safe(className(a.classId))} · ${safe(a.date)}</strong><p class="sub">Có mặt: ${Object.values(a.marks).filter(v=>v==='present').length} · Vắng: ${Object.values(a.marks).filter(v=>v==='absent').length}</p></div>`).join('')||'<p class="sub">Chưa có buổi điểm danh.</p>'}</div>`;
};
function saveAttendance(){
  const classId=Number(el('ops-attendance-class').value),date=el('ops-attendance-date').value,students=ops().students.filter(s=>s.classId===classId);
  if(!date||!students.length)return toast('Chọn ngày và lớp có học viên');
  const marks={};for(const s of students)marks[s.id]=document.querySelector(`input[name="attendance-${s.id}"]:checked`)?.value||'present';
  const old=ops().attendance.find(a=>a.classId===classId&&a.date===date);
  if(old)old.marks=marks;else ops().attendance.push({classId,date,marks});
  attendanceClassId=classId;attendanceDate=date;opsAudit('Lưu điểm danh',className(classId)+' · '+date+' · vắng '+Object.values(marks).filter(v=>v==='absent').length);
  render();toast('Đã lưu điểm danh');
}
function learningReportMessage(s){
  const c=classById(s.classId),records=ops().attendance.filter(a=>a.classId===s.classId&&Object.hasOwn(a.marks,s.id));
  const present=records.filter(a=>a.marks[s.id]==='present').length,absent=records.length-present;
  const grade=s.name==='Minh Anh'&&state.reviewed?state.review.grade+'/10 (Writing)':'Chưa có điểm mới';
  return `Kính gửi ${s.parent},\nBáo cáo học tập của ${s.name} · lớp ${c?.name||'chưa xếp lớp'}:\nĐiểm danh: ${present} buổi có mặt, ${absent} buổi vắng.\nĐiểm mới nhất: ${grade}.\nTrung tâm Northstar English xin cảm ơn.`;
}
function previewLearningReport(){const s=ops().students.find(x=>x.id===Number(el('ops-report-student').value));el('ops-report-preview').textContent=s?learningReportMessage(s):'Chọn học viên để xem báo cáo.'}
function queueZaloLearningReport(){
  const s=ops().students.find(x=>x.id===Number(el('ops-report-student').value));if(!s)return toast('Chọn học viên');
  const message=learningReportMessage(s);ops().zaloOutbox.push({id:Date.now(),student:s.name,parent:s.parent,phone:s.phone,message,at:new Date().toISOString()});
  opsAudit('Tạo báo cáo Zalo demo',s.name+' · '+s.parent+' · '+className(s.classId));render();toast('Đã lưu báo cáo vào hộp thư Zalo demo');
}
const reportBeforeOps=views.financeReport;
views.financeReport=()=>reportBeforeOps().replaceAll('<span class="badge good">Chưa đóng</span>','<span class="badge bad">Chưa đóng</span>').replaceAll('<span class="badge good">Đóng một phần</span>','<span class="badge warn">Đóng một phần</span>');
const incomeTotal=()=>financeRows().reduce((n,r)=>n+r.paid,0);
const expenseTotal=()=>ops().expenses.reduce((n,x)=>n+x.amount,0);
views.expenses=()=>title('Chi phí & thu chi','Ghi nhận khoản mua vào và theo dõi dòng tiền demo',`<button class="btn secondary" onclick="exportCashflowCsv()">Xuất CSV thu chi</button>`)+
  `<div class="grid4"><div class="card metric"><label>Đã thu học phí</label><div class="value" style="font-size:21px">${money(incomeTotal())}</div></div><div class="card metric"><label>Chi phí</label><div class="value" style="font-size:21px">${money(expenseTotal())}</div></div><div class="card metric"><label>Thu trừ chi</label><div class="value" style="font-size:21px">${money(incomeTotal()-expenseTotal())}</div></div><div class="card metric"><label>Số khoản chi</label><div class="value">${ops().expenses.length}</div></div></div>
  <div class="section card form-card"><h2>Thêm khoản chi</h2><div class="form-grid"><label class="field">Ngày chi<input id="ops-expense-date" type="date" value="${todayLocal()}"></label><label class="field">Nhóm chi<select id="ops-expense-category"><option>Học liệu</option><option>Cơ sở vật chất</option><option>Lương & thù lao</option><option>Marketing</option><option>Khác</option></select></label><label class="field">Nội dung<input id="ops-expense-description" maxlength="150" placeholder="Mua sách, thuê phòng..."></label><label class="field">Số tiền (VNĐ)<input id="ops-expense-amount" type="number" min="1" max="1000000000"></label><label class="field">Mã chứng từ / ghi chú<input id="ops-expense-note" maxlength="120" placeholder="Hóa đơn hoặc số chứng từ"></label></div><button class="btn" onclick="addExpense()">Lưu khoản chi</button></div>
  <div class="section card table-card"><table><thead><tr><th>Ngày</th><th>Nhóm chi</th><th>Nội dung</th><th>Chứng từ / ghi chú</th><th>Số tiền</th></tr></thead><tbody>${ops().expenses.slice().reverse().map(x=>`<tr><td>${safe(x.date)}</td><td>${safe(x.category)}</td><td>${safe(x.description)}</td><td>${safe(x.note)}</td><td><strong>${money(x.amount)}</strong></td></tr>`).join('')}</tbody></table></div>
  <div class="section card form-card"><h2>Nhật ký chi phí</h2>${ops().audit.filter(a=>a.action==='Ghi nhận chi phí').slice().reverse().map(a=>`<div class="question"><strong>${safe(a.detail)}</strong><span class="muted">${safe(a.actor)} · ${new Date(a.at).toLocaleString('vi-VN')}</span></div>`).join('')||'<p class="sub">Chưa có khoản chi mới.</p>'}</div>`;
const dashboardBeforeOperations=views.dashboard;
views.dashboard=()=>dashboardBeforeOperations()
  .replace(/(<label>Học sinh đang học<\/label><div class="value">)\d+(<\/div>)/,(_,a,b)=>a+ops().students.length+b)
  .replace(/(<label>Lớp đang vận hành<\/label><div class="value">)\d+(<\/div>)/,(_,a,b)=>a+ops().classes.length+b);
function addExpense(){
  const date=el('ops-expense-date').value,category=el('ops-expense-category').value,description=el('ops-expense-description').value.trim(),amount=Number(el('ops-expense-amount').value),note=el('ops-expense-note').value.trim();
  if(!date||description.length<4||!Number.isSafeInteger(amount)||amount<1||amount>1000000000)return toast('Kiểm tra ngày, nội dung và số tiền');
  ops().expenses.push({id:Date.now(),date,category,description,amount,note});opsAudit('Ghi nhận chi phí',description+' · '+money(amount));render();toast('Đã lưu khoản chi');
}
function exportCashflowCsv(){
  const line=a=>a.map(v=>{const value=String(v??'');const cell=/^[\s]*[=+@-]/.test(value)&&typeof v!=='number'?"'"+value:value;return '"'+cell.replaceAll('"','""')+'"'}).join(',');
  const rows=[['Loại','Ngày','Đối tượng','Nội dung','Số tiền (VNĐ)','Ghi chú']];
  for(const r of financeRows()){
    for(const p of r.payments)rows.push(['Thu',p.at.slice(0,10),r.parent,r.course+' · '+r.term,p.amount,p.note]);
    const detailed=r.payments.reduce((n,p)=>n+p.amount,0);
    if(r.paid>detailed)rows.push(['Thu','',r.parent,r.course+' · '+r.term,r.paid-detailed,'Số dư mẫu chưa có chứng từ chi tiết']);
  }
  for(const x of ops().expenses)rows.push(['Chi',x.date,x.category,x.description,-x.amount,x.note]);
  const blob=new Blob(['\uFEFF'+rows.map(line).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='northstar-thu-chi.csv';a.click();URL.revokeObjectURL(url);
}
const opsStyle=document.createElement('style');
opsStyle.textContent=`aside{overflow-y:auto}.ops-group{margin:12px 0 2px}.ops-group-title{font-size:10px;letter-spacing:1.3px;font-weight:800;color:#8ea5d0;background:#22345d;border-radius:8px;padding:10px 12px;margin:0 0 5px}.ops-group .nav{font-size:12px;padding:10px 12px}.ops-group .nav b{font-size:16px}.side-bottom{flex-shrink:0;margin-top:20px}@media(max-width:1000px){.ops-group-title{font-size:0;padding:2px}.ops-group{margin:3px 0}}@media(max-width:650px){aside{height:auto;max-height:92px}.ops-group{display:flex;align-items:center;flex:none}.ops-group-title{display:none}.ops-group .nav{width:auto;white-space:nowrap}}`;
document.head.append(opsStyle);
const operationsNav={
  manager:[['TỔNG QUAN',['dashboard','reports']],['TUYỂN SINH',['admissions']],['TỔ CHỨC DẠY HỌC',['classes','attendance','library']],['TÀI CHÍNH',['tuition','promotions','financeReport','expenses','notice']]],
  teacher:[['HỌC VỤ',['classes','attendance','library','assign','quizBuilder','gradebook','review','reports']]],
  student:[['HỌC TẬP',['student','quizList','progress']]],
  parent:[['PHỤ HUYNH',['parent']]]
};
const operationsLabels={admissions:['♙','Học viên'],attendance:['☑','Điểm danh'],expenses:['▤','Chi phí']};
function arrangeOperationsNav(){
  const aside=document.querySelector('aside'),role=currentAccount()?.role;if(!aside||!role)return;
  aside.querySelectorAll('.ops-group').forEach(group=>{group.querySelectorAll('.nav').forEach(nav=>aside.insertBefore(nav,group));group.remove()});
  for(const [id,[icon,label]] of Object.entries(operationsLabels)){
    let nav=aside.querySelector(`[data-page="${id}"]`);
    if(!nav){nav=document.createElement('button');nav.className='nav';nav.dataset.page=id;nav.innerHTML=`<b>${icon}</b><span>${label}</span>`;nav.onclick=()=>go(id);aside.insertBefore(nav,aside.querySelector('.side-bottom'))}
  }
  for(const nav of aside.querySelectorAll('.nav'))nav.style.display='none';
  for(const [heading,ids] of operationsNav[role]||[]){
    const group=document.createElement('div');group.className='ops-group';
    const h=document.createElement('div');h.className='ops-group-title';h.textContent=heading;group.append(h);
    for(const id of ids){const nav=aside.querySelector(`[data-page="${id}"]`);if(nav){nav.style.display='flex';nav.classList.toggle('active',id===page);group.append(nav)}}
    aside.insertBefore(group,aside.querySelector('.side-bottom'));
  }
}
const renderBeforeOperations=render;
render=function(){ensureOperations();renderBeforeOperations();arrangeOperationsNav();if(['admissions','attendance','expenses'].includes(page))el('crumb').textContent=({admissions:'Tuyển sinh / Học viên',attendance:'Điểm danh',expenses:'Chi phí'})[page]};
const goBeforeOperations=go;
go=function(target){
  const allowed={admissions:['manager'],attendance:['manager','teacher'],expenses:['manager']};
  if(allowed[target]){if(!allowed[target].includes(currentAccount()?.role))return toast('Tài khoản này không có quyền xem');page=target;render();window.scrollTo(0,0);return}
  goBeforeOperations(target);
};
render();
