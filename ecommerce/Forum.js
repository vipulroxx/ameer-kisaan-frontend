import MicButton from '../ui/MicButton';
import ReadAloud from '../ui/ReadAloud';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Menu,
  MenuItem,
  Avatar,
  Collapse,
  Alert,
  CircularProgress,
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PersonIcon from '@mui/icons-material/Person';
import ReplyIcon from '@mui/icons-material/Reply';
import { forumApi, getCurrentUser, onSessionChange } from '../services/api';
import { useCopy } from '../i18n';
import ScreenHeader from '../ui/ScreenHeader';
import EmptyState from '../ui/EmptyState';
import { Conversation } from '../ui/Illustrations';
import { panelSx } from '../ui/Layout';

const COPY = {
  en: {
    title: 'Community Forum', short: 'Ask other farmers. Share what worked.', intro: 'Ask other farmers, share what worked in your field. Be respectful; do not share phone or Aadhaar numbers.',
    edit: 'Edit your post', add: 'Write a post', post: 'Post', reply: 'Reply', edited: 'edited', none: 'No posts yet. Start the conversation!',
    more: 'Load more', sort: 'Sort', liked: 'Most liked', recent: 'Most recent', like: 'Like', menu: 'More options', confirmDelete: 'Delete this post?',
  },
  hi: {
    title: 'किसान चौपाल', short: 'दूसरे किसानों से पूछें, अपना अनुभव बताएँ।', intro: 'दूसरे किसानों से पूछें, अपने खेत में जो काम आया वह बताएँ। सम्मान से बात करें; फ़ोन या आधार नंबर न डालें।',
    edit: 'अपनी पोस्ट बदलें', add: 'पोस्ट लिखें', post: 'पोस्ट करें', reply: 'जवाब दें', edited: 'बदली गई', none: 'अभी कोई पोस्ट नहीं। बातचीत शुरू करें!',
    more: 'और देखें', sort: 'क्रम', liked: 'सबसे पसंद', recent: 'सबसे नई', like: 'पसंद', menu: 'और विकल्प', confirmDelete: 'यह पोस्ट हटाएँ?',
  },
};

const Forum = () => {
  const { t, lang } = useCopy(COPY);
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [me, setMe] = useState(getCurrentUser());

  useEffect(() => onSessionChange((u) => setMe(u)), []);

  const load = useCallback(async (next) => {
    setLoading(true);
    try {
      const page = await forumApi.list(next);
      setPosts((prev) => {
        if (next) return [...prev, ...page.items];
        // Keep posts created while this page was loading, so a slow load cannot drop them.
        const ids = new Set(page.items.map((p) => p.id));
        return [...prev.filter((p) => p.local && !ids.has(p.id)), ...page.items];
      });
      setCursor(page.nextCursor);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const replacePost = (updated) => setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  const run = async (fn) => {
    try {
      await fn();
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    run(async () => {
      if (editingId) {
        replacePost(await forumApi.edit(editingId, text));
        setEditingId(null);
      } else {
        const post = await forumApi.create(text);
        setPosts((prev) => [{ ...post, local: true }, ...prev]);
      }
      setCommentText('');
    });
  };

  const handleReplySubmit = (e, post) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!text) return;
    run(async () => {
      const reply = await forumApi.reply(post.id, text);
      replacePost({ ...post, replyCount: post.replyCount + 1, replies: [...post.replies, reply] });
      setReplyText('');
    });
  };

  const toggleLike = (post) => run(async () => {
    replacePost(post.likedByMe ? await forumApi.unlike(post.id) : await forumApi.like(post.id));
  });

  const handleEdit = () => {
    setCommentText(selected.text);
    setEditingId(selected.id);
    closeMenu();
  };

  const handleDelete = () => {
    if (!window.confirm(t('confirmDelete'))) { closeMenu(); return; }
    const post = selected;
    closeMenu();
    run(async () => {
      await forumApi.remove(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    });
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setSelected(null);
  };

  const canModify = (post) => me && (post.authorId === me.id || me.role === 'admin');

  return (
    <>
    <ScreenHeader title={t('title')} subtitle={t('short')} speak={[t('title'), t('intro')]} art={<Conversation />} />
    <Box sx={panelSx}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <form onSubmit={handleCommentSubmit} style={{ marginBottom: '20px' }}>
        <TextField
          fullWidth
          label={editingId ? t('edit') : t('add')}
          variant="outlined"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          inputProps={{ maxLength: 2000 }}
          multiline
          required
        />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
          <Button type="submit" variant="contained" color="primary">
            {editingId ? t('save') : t('post')}
          </Button>
          <MicButton value={commentText} onChange={(v) => setCommentText(v.slice(0, 2000))} />
        </Box>
        {editingId && (
          <Button sx={{ marginTop: 1, ml: 1 }} onClick={() => { setEditingId(null); setCommentText(''); }}>{t('cancel')}</Button>
        )}
      </form>

      <List sx={{ marginTop: 2 }}>
        {posts.map((post) => (
          <div key={post.id}>
            <ListItem sx={{ display: 'flex', alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, padding: '10px 0' }}>
              <Avatar sx={{ marginRight: { xs: 1.5, sm: 2 } }}><PersonIcon /></Avatar>
              {/* React escapes text, so user content can never inject HTML or script */}
              <ListItemText
                sx={{ flex: '1 1 0', minWidth: 0, overflowWrap: 'anywhere' }}
                primary={`${post.authorName}: ${post.text}`}
                secondary={`${new Date(post.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN')}${post.editedAt ? ` (${t('edited')})` : ''}`}
              />
              {/* On phones the actions drop to their own row under the post. */}
              <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'flex-end', sm: 'flex-start' } }}>
              <ReadAloud compact text={`${post.authorName}: ${post.text}`} sx={{ mr: 0.5 }} />
              <IconButton onClick={() => toggleLike(post)} color="primary" aria-label={t('like')}>
                {post.likedByMe ? <ThumbUpIcon /> : <ThumbUpOutlinedIcon />}
              </IconButton>
              <Typography variant="body2" sx={{ marginLeft: 1 }}>{post.likes}</Typography>
              {canModify(post) && (
                <IconButton onClick={(e) => { setAnchorEl(e.currentTarget); setSelected(post); }} aria-label={t('menu')}>
                  <MoreVertIcon />
                </IconButton>
              )}
              <IconButton onClick={() => setExpanded(expanded === post.id ? null : post.id)} aria-label={t('reply')}>
                <ReplyIcon />
              </IconButton>
              <Typography variant="body2">{post.replyCount}</Typography>
              </Box>
            </ListItem>
            <Collapse in={expanded === post.id} timeout="auto" unmountOnExit>
              <Box sx={{ paddingLeft: { xs: 1, sm: 4 } }}>
                <form onSubmit={(e) => handleReplySubmit(e, post)} style={{ display: 'flex', marginBottom: '10px' }}>
                  <TextField
                    label={t('reply')}
                    variant="outlined"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    inputProps={{ maxLength: 2000 }}
                    required
                    size="small"
                    sx={{ flexGrow: 1, marginRight: 1 }}
                  />
                  <Button type="submit" variant="contained" color="primary" size="small">{t('reply')}</Button>
                </form>
                {post.replies.map((reply) => (
                  <Box key={reply.id} sx={{ display: 'flex', alignItems: 'flex-start', padding: '5px 0' }}>
                    <Avatar sx={{ marginRight: 1, width: 32, height: 32 }}><PersonIcon fontSize="small" /></Avatar>
                    <Typography variant="body2" sx={{ minWidth: 0, overflowWrap: 'anywhere', pt: 0.75 }}>
                      <b>{reply.authorName}:</b> {reply.text}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Collapse>
          </div>
        ))}
      </List>
      {loading && <CircularProgress size={24} />}
      {!loading && posts.length === 0 && <EmptyState art={<Conversation />} text={t('none')} />}
      {cursor && !loading && <Button onClick={() => load(cursor)}>{t('more')}</Button>}

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
        {selected && me && selected.authorId === me.id && <MenuItem onClick={handleEdit}>{t('edit')}</MenuItem>}
        <MenuItem onClick={handleDelete}>{t('delete')}</MenuItem>
      </Menu>

      <Divider sx={{ margin: '20px 0' }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{t('sort')}</Typography>
      <Button variant="outlined" onClick={() => setPosts([...posts].sort((a, b) => b.likes - a.likes))} sx={{ marginRight: 1, mt: 1 }}>
        {t('liked')}
      </Button>
      <Button variant="outlined" sx={{ mt: 1 }} onClick={() => setPosts([...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))}>
        {t('recent')}
      </Button>
    </Box>
    </>
  );
};

export default Forum;
