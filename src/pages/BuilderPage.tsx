import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Snackbar, Alert, Stack, TextField, Tooltip, Typography, alpha,
} from '@mui/material';
import {
  ArrowBack as BackIcon, Save as SaveIcon, Publish as PublishIcon,
  ContentCopy as CopyIcon, Visibility as PreviewIcon,
} from '@mui/icons-material';
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react';
import type { ICreatorOptions } from 'survey-creator-core';
import { useSurveyStore } from '@/store/survey-store';
import '@/config/surveyjs-setup';

const CREATOR_OPTIONS: ICreatorOptions = {
  showLogicTab: true,
  showJSONEditorTab: true,
  showTranslationTab: false,
  showThemeTab: true,
  isAutoSave: false,
  showSurveyTitle: false,
  questionTypes: [
    'text', 'comment', 'radiogroup', 'checkbox', 'dropdown', 'tagbox',
    'rating', 'ranking', 'boolean', 'file', 'imagepicker',
    'matrix', 'matrixdropdown', 'matrixdynamic', 'multipletext',
    'panel', 'paneldynamic', 'signaturepad', 'expression', 'html',
  ],
};

const DEFAULT_SCHEMA = {
  locale: 'vi',
  pages: [{ name: 'trang1', title: 'Trang 1', elements: [] }],
  showQuestionNumbers: 'on',
  questionTitleLocation: 'top',
  showProgressBar: 'top',
  progressBarType: 'pages',
  completedHtml: '<h3>Cảm ơn bạn đã hoàn thành khảo sát!</h3><p>Phản hồi của bạn đã được ghi nhận.</p>',
};

export default function BuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { surveys, addSurvey, updateSurvey, publish } = useSurveyStore();
  const existing = id ? surveys.find((s) => s.id === id) : null;

  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [snack, setSnack] = useState<{ open: boolean; msg: string; sev: 'success' | 'error' }>({ open: false, msg: '', sev: 'success' });
  const [publishDlg, setPublishDlg] = useState(false);
  const [copied, setCopied] = useState(false);

  const creator = useMemo(() => {
    const c = new SurveyCreator(CREATOR_OPTIONS);
    c.locale = 'vi';
    c.JSON = existing?.schema || DEFAULT_SCHEMA;
    return c;
  }, []);

  // Sync khi existing load từ persist
  useEffect(() => {
    if (existing && !title) {
      setTitle(existing.title);
      setDescription(existing.description);
      creator.JSON = existing.schema;
    }
  }, [existing]);

  function handleSave() {
    if (!title.trim()) {
      setSnack({ open: true, msg: 'Vui lòng nhập tên khảo sát', sev: 'error' });
      return;
    }
    const schema = creator.JSON;
    if (id) {
      updateSurvey(id, { title: title.trim(), description: description.trim(), schema });
      setSnack({ open: true, msg: 'Đã lưu khảo sát', sev: 'success' });
    } else {
      const newId = addSurvey({ title: title.trim(), description: description.trim(), schema });
      setSnack({ open: true, msg: 'Đã tạo khảo sát', sev: 'success' });
      setTimeout(() => navigate(`/edit/${newId}`, { replace: true }), 400);
    }
  }

  function handlePublish() {
    if (!id) {
      setSnack({ open: true, msg: 'Lưu trước khi phát hành', sev: 'error' });
      return;
    }
    // Save first
    updateSurvey(id, { title: title.trim(), description: description.trim(), schema: creator.JSON });
    publish(id);
    setPublishDlg(true);
  }

  const publicUrl = existing?.publicUrl || (id ? `${window.location.origin}/fill/${id}` : '');
  function handleCopy() { navigator.clipboard.writeText(publicUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f9fafb' }}>
      {/* Top bar */}
      <Box sx={{ px: 3, py: 1.5, bgcolor: '#fff', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={2}>
            <Tooltip title="Quay lại">
              <IconButton onClick={() => navigate('/')}><BackIcon /></IconButton>
            </Tooltip>
            <Box>
              <TextField variant="standard" placeholder="Nhập tên khảo sát..." value={title} onChange={(e) => setTitle(e.target.value)}
                InputProps={{ disableUnderline: true, sx: { fontSize: '1.15rem', fontWeight: 700 } }}
                sx={{ minWidth: 300 }}
              />
              <TextField variant="standard" placeholder="Mô tả ngắn (tùy chọn)" value={description} onChange={(e) => setDescription(e.target.value)} fullWidth
                InputProps={{ disableUnderline: true, sx: { fontSize: '0.85rem', color: '#6b7280' } }}
              />
            </Box>
          </Stack>
          <Stack direction="row" spacing={1.5}>
            {id && existing?.status === 'published' && (
              <Button variant="outlined" size="small" startIcon={<PreviewIcon />}
                onClick={() => window.open(`/fill/${id}`, '_blank')}
                sx={{ textTransform: 'none', borderRadius: 2 }}>
                Xem trước
              </Button>
            )}
            <Button variant="outlined" startIcon={<SaveIcon />} onClick={handleSave}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600 }}>
              Lưu
            </Button>
            {id && existing?.status !== 'published' && (
              <Button variant="contained" color="success" startIcon={<PublishIcon />} onClick={handlePublish}
                sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600, boxShadow: '0 4px 14px rgba(22,163,74,0.25)' }}>
                Phát hành
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Creator */}
      <Box sx={{
        flex: 1, overflow: 'hidden',
        '& .svc-creator': { height: '100%' },
        '& .svc-creator__area': { height: '100%' },
      }}>
        <SurveyCreatorComponent creator={creator} />
      </Box>

      {/* Publish dialog */}
      <Dialog open={publishDlg} onClose={() => setPublishDlg(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle><Stack direction="row" alignItems="center" spacing={1}><PublishIcon color="success" /><Typography fontWeight={700} variant="h6">Đã phát hành!</Typography></Stack></DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>Chia sẻ liên kết để thu thập phản hồi:</Typography>
          <TextField fullWidth value={publicUrl} InputProps={{ readOnly: true, endAdornment: (
            <Button size="small" onClick={handleCopy} sx={{ textTransform: 'none', fontWeight: 600 }}>{copied ? 'Đã sao chép!' : 'Sao chép'}</Button>
          ) }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: (t) => alpha(t.palette.primary.main, 0.04) } }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPublishDlg(false)} sx={{ textTransform: 'none' }}>Đóng</Button>
          <Button variant="contained" onClick={() => window.open(`/fill/${id}`, '_blank')} sx={{ textTransform: 'none', borderRadius: 2 }}>Mở trang điền</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.sev} variant="filled" sx={{ borderRadius: 2 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
