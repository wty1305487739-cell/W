/*
 * Kirameku-compatible adapter. Public content is hydrated from /api/content.
 * Profiles, community comments and cultivation use the local SQLite service.
 * External Kirameku/FastAPI/OAuth/Reader3 services are not connected here.
 */
(() => {
  'use strict';
  const copy = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const data = () => window.DEMO_DATA || (window.DEMO_DATA = {});
  const list = key => Array.isArray(data()[key]) ? data()[key] : (data()[key] = []);
  const log = (method, path, query, body) => {
    const record = { method, path };
    if (query && Object.keys(query).length) record.query = copy(query);
    if (body !== undefined) record.body = copy(body);
    (window.DEMO_REQUEST_LOG || (window.DEMO_REQUEST_LOG = [])).push(record);
  };
  class ApiError extends Error {
    constructor(message, status = 400) { super(message); this.name = 'ApiError'; this.status = status; }
  }
  const fail = (message, status = 404) => { throw new ApiError(message, status); };
  const find = (items, id) => items.find(x => String(x.id) === String(id));
  const flatten = items => items.flatMap(x => [x, ...flatten(x.replies || [])]);
  const treeFind = (items, id) => find(flatten(items), id);
  const byDate = (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0);
  const page = (items, query = {}, defaultSize = 20, maxSize = 200) => {
    const p = Number(query.page ?? 1), size = Number(query.size ?? defaultSize);
    if (!Number.isInteger(p) || p < 1 || !Number.isInteger(size) || size < 1 || size > maxSize) {
      fail('分页参数超出原接口范围', 422);
    }
    return items.slice((p - 1) * size, p * size);
  };
  const likes = (resource, unlike) => {
    if (!resource) fail('内容不存在');
    resource.likes = Math.max(0, Number(resource.likes || 0) + (unlike ? -1 : 1));
    return resource;
  };
  const pathId = id => encodeURIComponent(String(id));
  // Local identity helpers are demo state only, never an authentication endpoint.
  // No identity or an explicit null means signed out. The UI opts into a fixture identity.
  const currentUser = () => Object.prototype.hasOwnProperty.call(window, 'DEMO_USER')
    ? window.DEMO_USER
    : (API.user || null);
  const user = () => {
    const identity = currentUser();
    if (!identity) fail('请先选择访客身份', 401);
    return copy(identity);
  };
  const postListFields = item => {
    const result = copy(item);
    delete result.content; // PostOut response_model omits content on list requests.
    return result;
  };
  const approvedTree = items => items.filter(x => !x.status || x.status === 'approved').map(x => ({
    ...copy(x), replies: approvedTree(x.replies || [])
  }));
  const nextId = items => Math.max(0, ...flatten(items).map(x => Number(x.id) || 0)) + 1;
  const createTreeItem = (collection, fields) => {
    const items = list(collection), parent = fields.parent_id ? treeFind(items, fields.parent_id) : null;
    if (fields.parent_id && !parent) fail('被回复的内容不存在');
    if (typeof fields.content !== 'string' || !fields.content.trim()) fail('请先填写内容', 422);
    const item = {
      id: nextId(items), ...fields, parent_id: fields.parent_id || null,
      status: 'approved', likes: 0, created_at: new Date().toISOString(), github_user: user(), replies: []
    };
    if (collection === 'messages') { item.github_user_id = item.github_user.id; item.ip = ''; }
    if (parent) parent.replies = [item, ...(parent.replies || [])];
    else items.unshift(item);
    return copy(item);
  };
  const API = {
    mode: 'demo', ApiError,
    setDemoUser(identity) {
      if (identity !== null && (!identity || typeof identity !== 'object' || !identity.login || !Number.isInteger(Number(identity.id)))) {
        fail('访客信息不完整', 422);
      }
      window.DEMO_USER = identity === null ? null : {
        id: Number(identity.id), login: String(identity.login),
        avatar: String(identity.avatar || ''), bio: String(identity.bio || '')
      };
      API.user = copy(window.DEMO_USER);
      return copy(window.DEMO_USER);
    },
    getDemoUser() { return copy(currentUser()); },
    async getPosts(params = {}) {
      log('GET', '/api/posts', params);
      let rows = list('posts').slice();
      if (params.status) rows = rows.filter(x => x.status === params.status);
      if (params.category) {
        const category = list('categories').find(x => x.slug === params.category);
        if (category) rows = rows.filter(x => x.category === category.name);
      }
      if (params.tag) {
        const tag = list('tags').find(x => x.slug === params.tag);
        if (tag) rows = rows.filter(x => (x.tags || []).includes(tag.name));
      }
      rows.sort((a, b) => Number(!!b.is_pinned) - Number(!!a.is_pinned) || byDate(a, b));
      return page(rows, params, 10).map(postListFields);
    },
    async getPostsCount(status) {
      log('GET', '/api/posts/count', status ? { status } : undefined);
      return { count: list('posts').filter(x => !status || x.status === status).length };
    },
    async getPostBySlug(slug) {
      log('GET', `/api/posts/${pathId(slug)}`);
      const post = list('posts').find(x => x.slug === slug);
      if (!post) fail('文章不存在');
      post.views = Number(post.views || 0) + 1;
      return copy(post);
    },
    async getPostById(postId) {
      log('GET', `/api/posts/detail/${pathId(postId)}`);
      return copy(find(list('posts'), postId) || fail('文章不存在'));
    },
    async likePost(postId, unlike = false) {
      log('POST', `/api/posts/${pathId(postId)}/${unlike ? 'unlike' : 'like'}`);
      return { likes: likes(find(list('posts'), postId), unlike).likes };
    },
    async getCategories() { log('GET', '/api/categories'); return copy(list('categories')); },
    async getTags() { log('GET', '/api/tags'); return copy(list('tags')); },
    async getPostComments(postId) {
      log('GET', `/api/comments/post/${pathId(postId)}`);
      return approvedTree(list('comments').filter(x => String(x.post_id) === String(postId)));
    },
    async createComment(body) {
      log('POST', '/api/comments', undefined, body);
      return createTreeItem('comments', { post_id: body.post_id, parent_id: body.parent_id, content: body.content });
    },
    async likeComment(commentId, unlike = false) {
      log('POST', `/api/comments/${pathId(commentId)}/${unlike ? 'unlike' : 'like'}`);
      const result = copy(likes(treeFind(list('comments'), commentId), unlike));
      result.replies = []; // Original service formats this one comment, without recursively fetching replies.
      return result;
    },
    async getChatters(params = {}) {
      log('GET', '/api/chatters', params);
      return copy(page(list('chatters').filter(x => x.status === 'published').slice().sort(byDate), params));
    },
    async getChattersCount(status = 'published') {
      log('GET', '/api/chatters/count', { status });
      return { count: list('chatters').filter(x => !status || x.status === status).length };
    },
    async getChatterById(chatterId) {
      log('GET', `/api/chatters/${pathId(chatterId)}`);
      return copy(find(list('chatters'), chatterId) || fail('说说不存在'));
    },
    async getChatterComments(chatterId) {
      log('GET', `/api/chatters/${pathId(chatterId)}/comments`);
      return approvedTree(list('chatterComments').filter(x => String(x.chatter_id) === String(chatterId)));
    },
    async createChatterComment(body) {
      log('POST', '/api/chatters/comments', undefined, body);
      const chatter = find(list('chatters'), body.chatter_id);
      if (!chatter) fail('说说不存在');
      const result = createTreeItem('chatterComments', { chatter_id: body.chatter_id, parent_id: body.parent_id, content: body.content });
      chatter.comments_count = Number(chatter.comments_count || 0) + 1;
      return result;
    },
    async likeChatter(chatterId, unlike = false) {
      log('POST', `/api/chatters/${pathId(chatterId)}/${unlike ? 'unlike' : 'like'}`);
      return { likes: likes(find(list('chatters'), chatterId), unlike).likes };
    },
    async likeChatterComment(commentId, unlike = false) {
      log('POST', `/api/chatters/comments/${pathId(commentId)}/${unlike ? 'unlike' : 'like'}`);
      const result = copy(likes(treeFind(list('chatterComments'), commentId), unlike));
      result.replies = [];
      return result;
    },
    async getMessages(params = {}) {
      log('GET', '/api/messages', params);
      return copy(page(approvedTree(list('messages')).sort(byDate), params, 20, 100));
    },
    async getMessagesCount() {
      log('GET', '/api/messages/count');
      return { count: list('messages').filter(x => !x.status || x.status === 'approved').length };
    },
    async createMessage(body) {
      log('POST', '/api/messages', undefined, body);
      return createTreeItem('messages', { parent_id: body.parent_id, content: body.content });
    },
    async likeMessage(messageId, unlike = false) {
      log('POST', `/api/messages/${pathId(messageId)}/${unlike ? 'unlike' : 'like'}`);
      return copy(likes(treeFind(list('messages'), messageId), unlike));
    },
    async getBookmarks() { log('GET', '/api/bookmarks'); return copy(list('bookmarks')); },
    async getBookmarkCategories() {
      log('GET', '/api/bookmarks/categories');
      return list('bookmarks').map(({ sites, ...category }) => copy(category));
    },
    async getBookmarkSites(categoryId) {
      const query = categoryId == null ? undefined : { category_id: categoryId };
      log('GET', '/api/bookmarks/sites', query);
      return copy(list('bookmarks').flatMap(x => x.sites || []).filter(x => categoryId == null || String(x.category_id) === String(categoryId)));
    },
    async getProjects() { log('GET', '/api/projects'); return copy(list('projects')); },
    async getProjectBySlug(slug) {
      log('GET', `/api/projects/${pathId(slug)}`);
      return copy(list('projects').find(x => x.slug === slug) || fail('项目不存在'));
    },
    async getFriendLinks() {
      log('GET', '/api/friend-links');
      return copy((data().friends || data().friendLinks || []).filter(x => x.is_approved));
    },
    async getAlbums() { log('GET', '/api/albums'); return copy(list('albums')); },
    async getAlbumById(albumId) {
      log('GET', `/api/albums/${pathId(albumId)}`);
      return copy(find(list('albums'), albumId) || fail('相册不存在'));
    },
    async getAlbumPhotos(albumId) {
      log('GET', `/api/albums/${pathId(albumId)}/photos`);
      return copy(list('photos').filter(x => String(x.album_id) === String(albumId)));
    },
    async getSiteConfig() { log('GET', '/api/site-config'); return copy(data().siteConfig || {}); },
    async getSiteConfigByKey(key) {
      log('GET', `/api/site-config/${pathId(key)}`);
      if (!(key in (data().siteConfig || {}))) fail(`配置 ${key} 不存在`);
      return copy(data().siteConfig[key]); // Backend returns parsed value; original TS annotation is inaccurate.
    },
    async getBookshelf() {
      log('GET', '/reader3/getBookshelf');
      return { isSuccess: true, data: copy(list('books')) };
    },
    async getChapterList(bookUrl, bookSourceUrl = '') {
      log('POST', '/reader3/getChapterList', undefined, { url: bookUrl, bookSourceUrl: bookSourceUrl || '', refresh: 0 });
      const chapters = (data().chapters || {})[bookUrl];
      if (!chapters) return { isSuccess: false, data: [], errorMsg: '没有找到这本书的目录' };
      return { isSuccess: true, data: chapters.map(({ title, index }) => ({ title, index })) };
    },
    async getBookContent(bookUrl, index) {
      log('POST', '/reader3/getBookContent', undefined, { url: bookUrl, index });
      const chapter = ((data().chapters || {})[bookUrl] || []).find(x => Number(x.index) === Number(index));
      return chapter ? { isSuccess: true, data: chapter.content || '' } : { isSuccess: false, data: '', errorMsg: '没有找到这一章' };
    },
    async searchBookMulti(key) {
      log('POST', '/reader3/searchBookMulti', undefined, { key, searchSize: 20, concurrentCount: 36 });
      return { isSuccess: true, data: copy(list('books').filter(x => `${x.name} ${x.author}`.includes(key))) };
    },
    async searchBook(key, bookSourceUrl) {
      log('POST', '/reader3/searchBook', undefined, { key, bookSourceUrl });
      return { isSuccess: true, data: copy(list('books').filter(x => `${x.name} ${x.author}`.includes(key) && (!bookSourceUrl || x.bookSourceUrl === bookSourceUrl || x.origin === bookSourceUrl))) };
    },
    async getBookSources() {
      log('GET', '/reader3/getBookSources', { simple: 1 });
      return { isSuccess: true, data: copy(data().bookSources || []) };
    },
    async saveBookProgress(bookUrl, index) {
      log('POST', '/reader3/saveBookProgress', undefined, { url: bookUrl, index });
      const book = list('books').find(x => x.bookUrl === bookUrl);
      if (book) {
        book.durChapterIndex = Number(index);
        book.durChapterTitle = ((data().chapters || {})[bookUrl] || []).find(x => Number(x.index) === Number(index))?.title || '';
      }
      // External API has no local response schema. Demo success envelope is for UI only.
      return { isSuccess: true, data: null };
    }
  };
  API.getComments = API.getPostComments;
  API.getPhotos = API.getAlbumPhotos;
  // Current profiles and community writes are backed by the local SQLite service.
  if(window.BlogAccount){
    API.mode='local';
    const account=window.BlogAccount;
    const ready=async()=>{if(!await account.ready)throw new ApiError(account.error || '个人档案尚未连接',503);};
    const rows=async(kind,target=0)=>{await ready();return account.request('/api/community?'+new URLSearchParams({kind,target}));};
    const create=async(kind,body,target=0)=>{await ready();const result=await account.request('/api/community',{method:'POST',body:JSON.stringify({kind,target,content:body.content,parent_id:body.parent_id,requestKey:body.requestKey || crypto.randomUUID()})});account.lastReward=result.reward;account.accept(result.account);return result;};
    const like=async(kind,id,unlike)=>{await ready();return account.request('/api/community/like',{method:'POST',body:JSON.stringify({kind,id,unlike})});};
    const originalChatter=API.getChatterById.bind(API),originalChatters=API.getChatters.bind(API);
    const withCommentCount=async item=>{const count=flatten(await rows('chatterComment',Number(item.id))).length;const original=find(list('chatters'),item.id);if(original)original.comments_count=count;return {...item,comments_count:count};};
    const sync=()=>{const p=account.state?.profile;if(p)API.setDemoUser({id:p.id,login:p.name,avatar:p.avatar,bio:p.bio});};
    document.addEventListener('blog:account-update',sync);sync();account.ready.then(sync);
    Object.assign(API,{
      getMessages:async(params={})=>page(await rows('forum'),params,20,100),
      getMessagesCount:async()=>({count:(await rows('forum')).length}),
      createMessage:body=>create('forum',body),
      getPostComments:id=>rows('comment',Number(id)),
      createComment:body=>create('comment',body,Number(body.post_id)),
      getChatterComments:id=>rows('chatterComment',Number(id)),
      getChatterById:async id=>withCommentCount(await originalChatter(id)),
      getChatters:async params=>Promise.all((await originalChatters(params)).map(withCommentCount)),
      createChatterComment:body=>create('chatterComment',body,Number(body.chatter_id)),
      likeMessage:(id,unlike)=>like('forum',id,unlike),
      likeComment:(id,unlike)=>like('comment',id,unlike),
      likeChatterComment:(id,unlike)=>like('chatterComment',id,unlike)
    });
  }
  window.DemoAPI = API;
})();
