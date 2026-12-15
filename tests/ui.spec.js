// Playwright UI regression for Mini App commit 2915d19d3de6d73473638cdca07ebeff0798a241.
// Save as tests/ui.spec.js; install @playwright/test and Chromium, start
// `npx vite --host 127.0.0.1 --port 5173 --strictPort`, then run
// `npx playwright test tests/ui.spec.js --workers=1` in another terminal.
// All API responses are fixtures; these tests never verify the real auth/backend.
import {test, expect} from '@playwright/test';
const API = 'https://redai-english-api.vercel.app', TOKEN = 'fixture-token';
const tabs = [['Trang chủ','Cùng học tiếng Anh mỗi ngày'],['Khám phá','Chọn lộ trình phù hợp'],['Luyện tập','Luyện tập mỗi ngày'],['Trò chuyện','Luyện giao tiếp'],['Cá nhân','Hành trình của bạn']];
async function setup(page, opt = {}) {
  const seen = [], unknown = [], errors = [];
  let pathCount = 0, reviewCount = 0;
  page.on('pageerror', e => errors.push(e.message));
  const json = (route,status,data) => route.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'},body:JSON.stringify(data)});
  await page.route(API+'/**', async route => {
    const req = route.request(), url = new URL(req.url());
    if (req.method()==='OPTIONS') return json(route,200,{});
    const r={path:url.pathname+url.search,method:req.method(),authorization:req.headers().authorization,body:req.postDataJSON()};
    seen.push(r);
    if (r.path==='/api/auth/login' && r.method==='POST') {
      if(opt.loginOffline) return route.abort('failed');
      return opt.login401 ? json(route,401,{error:'invalid'}) : json(route,200,{token:TOKEN});
    }
    if (r.path==='/api/auth/me' && r.method==='GET') return json(route,200,{role:opt.admin?'admin':'student'});
    if (r.path==='/api/v1/paths' && r.method==='GET') {
      if(++pathCount===1 && opt.pathsOffline) return route.abort('failed');
      return json(route,200,{paths:[{id:'p1',title:'Lộ trình thử',description:'Mô tả thử',position:0}]});
    }
    if (r.path==='/api/v1/paths/p1' && r.method==='GET') return json(route,200,{path:{id:'p1',title:'Lộ trình thử',description:'Mô tả thử'},lessons:[{id:'l1',title:'Bài học thử',description:'Nội dung thử'}]});
    if (r.path==='/api/v1/lessons/l1' && r.method==='GET') return json(route,200,{lesson:{id:'l1',title:'Bài học thử',description:'Nội dung thử'},vocabulary:[{id:'v1',word:'hello',meaning:'xin chào'}],grammar:[]});
    if (r.path==='/api/v1/lessons/l1/exercises' && r.method==='GET') return json(route,200,{exercises:[{id:'e1',prompt:'Chọn lời chào',options:['hello','bye']}]});
    if (r.path==='/api/v1/exercises/e1/attempts' && r.method==='POST') return json(route,200,{correct:true,explanation:'Đúng rồi'});
    if (r.path==='/api/v1/lessons/l1/complete' && r.method==='POST') return opt.completeOffline ? route.abort('failed') : json(route,200,{ok:true});
    if (r.path==='/api/v1/me/progress' && r.method==='GET') return json(route,200,{completedLessons:[{lessonId:'l1'}]});
    if (r.path==='/api/v1/me/reviews/due?limit=20' && r.method==='GET') return json(route,200,{reviews:[{wordId:'word/1',word:'hello',meaning:'xin chào'}]});
    if (r.path==='/api/v1/me/reviews/word%2F1' && r.method==='POST') {
      if(++reviewCount===1 && opt.reviewOffline) return route.abort('failed');
      return json(route,200,{nextReviewAt:'2030-01-01T00:00:00Z',intervalDays:1});
    }
    if (r.path==='/api/v1/admin/paths' && r.method==='POST' && opt.admin) return opt.adminOffline ? route.abort('failed') : json(route,200,{ok:true});
    unknown.push(r); return route.abort('blockedbyclient');
  });
  await page.goto('http://127.0.0.1:5173/');
  await expect(page.getByRole('heading',{name:'Cùng học tiếng Anh mỗi ngày'})).toBeVisible();
  return {seen,unknown,errors};
}
async function tab(page,name){await page.getByRole('navigation',{name:'Điều hướng chính'}).getByRole('button',{name,exact:true}).click()}
async function loginForm(page,password='test-password') {
  await tab(page,'Cá nhân');
  await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
  await page.getByLabel('Email hoặc số điện thoại').fill('learner@example.test');
  await page.locator('input[autocomplete=current-password]').fill(password);
  await page.locator('form').getByRole('button',{name:'Đăng nhập',exact:true}).click();
}
async function login(page){await loginForm(page);await expect(page.getByRole('status').filter({hasText:'Đã đăng nhập.'})).toBeVisible()}
async function lesson(page){
  await tab(page,'Khám phá');
  await page.getByRole('button',{name:/Lộ trình thử/}).click();
  await page.getByRole('button',{name:/Bài học thử/}).click();
  await expect(page.getByRole('heading',{name:'Bài học thử'})).toBeVisible();
}
function clean(s){expect(s.unknown).toEqual([]);expect(s.errors).toEqual([])}
for(const viewport of [{width:320,height:568},{width:390,height:844}]) test.describe(`${viewport.width}x${viewport.height}`,()=>{
  test.use({viewport});
  test('guest: five tabs and no private API calls',async({page})=>{
    const s=await setup(page), nav=page.getByRole('navigation',{name:'Điều hướng chính'});
    await expect(nav.getByRole('button')).toHaveCount(5);
    for(const [name,heading] of tabs){await tab(page,name);await expect(page.getByRole('heading',{name:heading})).toBeVisible();const b=nav.getByRole('button',{name,exact:true});await expect(b).toHaveAttribute('aria-current','page');await expect(b.locator('svg')).toBeVisible()}
    await tab(page,'Trò chuyện');await expect(page.getByText('Tính năng trò chuyện AI chưa được tích hợp.',{exact:false})).toBeVisible();
    expect(s.seen).toEqual([]);clean(s);
  });
  test('uncertain login POST is not automatically retried',async({page})=>{
    const s=await setup(page,{loginOffline:true});await loginForm(page);
    await expect(page.getByRole('alert')).toContainText('Chưa xác nhận được kết quả');
    await expect(page.getByRole('alert').getByRole('button',{name:'Thử lại'})).toHaveCount(0);
    expect(s.seen.map(x=>x.path)).toEqual(['/api/auth/login']);clean(s);
  });
  test('401 is not a successful login',async({page})=>{
    const s=await setup(page,{login401:true});await loginForm(page,'wrong');
    await expect(page.getByRole('alert')).toContainText('Thông tin đăng nhập không đúng hoặc phiên đã hết hạn');
    expect(s.seen.map(x=>x.path)).toEqual(['/api/auth/login']);clean(s);
  });
  test('GET network error, retry and logout clear private state',async({page})=>{
    const s=await setup(page,{pathsOffline:true});await login(page);
    expect(s.seen[0].body).toEqual({identifier:'learner@example.test',password:'test-password'});
    expect(s.seen[1].authorization).toBe('Bearer '+TOKEN);
    await tab(page,'Khám phá');await expect(page.getByRole('alert')).toContainText('Chưa kết nối được');
    await page.getByRole('alert').getByRole('button',{name:'Thử lại'}).click();await expect(page.getByRole('button',{name:/Lộ trình thử/})).toBeVisible();
    expect(s.seen.filter(x=>x.path==='/api/v1/paths')).toHaveLength(2);
    expect(s.seen.filter(x=>x.path==='/api/v1/paths').every(x=>x.authorization==='Bearer '+TOKEN)).toBeTruthy();
    await tab(page,'Cá nhân');await expect(page.getByRole('button',{name:'Quản trị nội dung'})).toHaveCount(0);
    await page.getByRole('button',{name:'Đăng xuất'}).click();await expect(page.getByRole('heading',{name:'Cùng học tiếng Anh mỗi ngày'})).toBeVisible();
    const n=s.seen.length;await tab(page,'Khám phá');await expect(page.getByRole('heading',{name:'Lưu hành trình học'})).toBeVisible();
    await expect(page.getByRole('button',{name:/Lộ trình thử/})).toHaveCount(0);await tab(page,'Luyện tập');
    await expect(page.getByRole('button',{name:'Bắt đầu ôn tập'})).toHaveCount(0);expect(s.seen).toHaveLength(n);clean(s);
  });
  test('explore, path, lesson, exercise and completion with fixtures',async({page})=>{
    const s=await setup(page);await login(page);await lesson(page);
    await expect(page.getByText('xin chào',{exact:true})).toBeVisible();await expect(page.getByText('Chưa có ngữ pháp trong bài này.')).toBeVisible();
    await page.getByRole('button',{name:'Nộp câu trả lời'}).click();await expect(page.getByRole('alert')).toContainText('Hãy nhập câu trả lời');
    expect(s.seen.filter(x=>x.path.endsWith('/attempts'))).toHaveLength(0);
    await page.getByLabel('hello',{exact:true}).check();await page.getByRole('button',{name:'Nộp câu trả lời'}).click();
    await expect(page.getByText('Chính xác!',{exact:false})).toBeVisible();
    const attempts=s.seen.filter(x=>x.path==='/api/v1/exercises/e1/attempts');expect(attempts).toHaveLength(1);
    expect(attempts[0].authorization).toBe('Bearer '+TOKEN);expect(attempts[0].body.answer).toBe('hello');expect(attempts[0].body.attemptId).toMatch(/^[0-9a-f]{32}$/);
    await page.getByRole('button',{name:'Hoàn thành bài học'}).click();await expect(page.getByRole('status').filter({hasText:'Đã hoàn thành bài học.'})).toBeVisible();
    expect(s.seen.filter(x=>x.path==='/api/v1/lessons/l1/complete')).toHaveLength(1);
    await tab(page,'Cá nhân');await page.getByRole('button',{name:/Tiến độ học tập/}).click();await expect(page.getByText('Đã hoàn thành 1 bài học')).toBeVisible();
    // Progress is also a fixture, not proof of server persistence.
    clean(s);
  });
  test('uncertain completion does not offer retry or claim success',async({page})=>{
    const s=await setup(page,{completeOffline:true});await login(page);await lesson(page);
    await page.getByRole('button',{name:'Hoàn thành bài học'}).click();
    await expect(page.getByRole('alert')).toContainText('Chưa xác nhận được kết quả');await expect(page.getByRole('alert').getByRole('button',{name:'Thử lại'})).toHaveCount(0);
    await expect(page.getByText('Đã hoàn thành bài học.',{exact:true})).toHaveCount(0);
    expect(s.seen.filter(x=>x.path==='/api/v1/lessons/l1/complete')).toHaveLength(1);clean(s);
  });
  test('flashcard reveal, uncertain rating and idempotent retry',async({page})=>{
    const s=await setup(page,{reviewOffline:true});await login(page);await tab(page,'Luyện tập');
    await page.getByRole('button',{name:'Bắt đầu ôn tập'}).click();await expect(page.getByText('hello',{exact:true})).toBeVisible();
    await expect(page.getByText('xin chào',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Xem nghĩa'}).click();
    await expect(page.getByText('xin chào',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Nhớ',exact:true}).click();
    await expect(page.getByRole('alert')).toContainText('Chưa xác nhận được kết quả');await expect(page.getByRole('button',{name:'Đóng',exact:true})).toBeDisabled();
    await expect(page.getByRole('button',{name:'Nhớ',exact:true})).toBeDisabled();await page.getByRole('alert').getByRole('button',{name:'Thử lại'}).click();
    await expect(page.getByText('Hiện chưa có từ nào cần ôn.')).toBeVisible();const posts=s.seen.filter(x=>x.method==='POST'&&x.path.startsWith('/api/v1/me/reviews/'));
    expect(posts).toHaveLength(2);expect(posts[0].authorization).toBe('Bearer '+TOKEN);expect(posts[1].authorization).toBe('Bearer '+TOKEN);
    expect(posts[0].body.rating).toBe('good');expect(posts[0].body.reviewId).toMatch(/^[0-9a-f]{32}$/);expect(posts[1].body).toEqual(posts[0].body);clean(s);
  });
  test('admin confirmation cancelled and uncertain save are safe',async({page})=>{
    const s=await setup(page,{admin:true,adminOffline:true});await login(page);await tab(page,'Cá nhân');
    await page.getByRole('button',{name:'Quản trị nội dung'}).click();await expect(page.getByRole('heading',{name:'Quản trị nội dung'})).toBeVisible();
    await expect(page.getByText('Lộ trình thử',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Thêm lộ trình'}).click();
    await page.getByLabel('Tiêu đề',{exact:true}).fill('Lộ trình kiểm thử');
    page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'Lưu nội dung'}).click();
    expect(s.seen.filter(x=>x.path==='/api/v1/admin/paths')).toHaveLength(0);
    page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Lưu nội dung'}).click();
    await expect(page.getByRole('alert')).toContainText('Không xác định được kết quả lưu');
    await expect(page.getByText('Đã lưu. Nội dung hiển thị ngay cho người học.')).toHaveCount(0);
    const posts=s.seen.filter(x=>x.path==='/api/v1/admin/paths');expect(posts).toHaveLength(1);
    expect(posts[0].authorization).toBe('Bearer '+TOKEN);expect(posts[0].body.title).toBe('Lộ trình kiểm thử');expect(posts[0].body.position).toBe(0);
    await expect(page.getByRole('alert').getByRole('button',{name:'Thử lại'})).toHaveCount(0);clean(s);
  });
});
