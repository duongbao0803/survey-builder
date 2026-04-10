import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Card, Chip, IconButton, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, Typography, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, InputAdornment, Paper, alpha,
} from '@mui/material';
import {
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, ContentCopy as CopyIcon,
  Publish as PublishIcon, Search as SearchIcon, Assignment as SurveyIcon,
  Visibility as ViewIcon, Block as CloseIcon, Replay as ReopenIcon,
} from '@mui/icons-material';
import { useSurveyStore, ISurvey, SurveyStatus } from '@/store/survey-store';

const statusChip: Record<SurveyStatus, { label: string; color: 'default' | 'success' | 'error' }> = {
  draft: { label: 'Bản nháp', color: 'default' },
  published: { label: 'Đã phát hành', color: 'success' },
  closed: { label: 'Đã đóng', color: 'error' },
};

export default function SurveyListPage() {
  const navigate = useNavigate();
  const { surveys, deleteSurvey, publish, closeSurvey, reopenSurvey } = useSurveyStore();
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [publishDialog, setPublishDialog] = useState<ISurvey | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = surveys.filter(
    (s) => s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = useCallback(() => {
    if (deleteId) { deleteSurvey(deleteId); setDeleteId(null); }
  }, [deleteId, deleteSurvey]);

  const handlePublish = useCallback((id: string) => {
    publish(id);
    const s = useSurveyStore.getState().getSurvey(id);
    if (s) setPublishDialog(s);
  }, [publish]);

  const handleCopy = useCallback((survey: ISurvey) => {
    const url = survey.publicUrl || `${window.location.origin}/fill/${survey.id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(survey.id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Khảo sát</Typography>
          <Typography variant="body2" color="text.secondary">Tạo, quản lý và phát hành biểu mẫu khảo sát</Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => navigate('/create')}
          sx={{ mt: { xs: 2, sm: 0 }, borderRadius: 2.5, px: 3, textTransform: 'none', fontWeight: 600, boxShadow: '0 4px 14px rgba(37,99,235,0.25)' }}
        >
          Tạo khảo sát mới
        </Button>
      </Stack>

      {/* Stats */}
      <Stack direction="row" spacing={2} sx={{ mb: 3, flexWrap: 'wrap', gap: 2 }}>
        {[
          { label: 'Tổng số', value: surveys.length, color: '#2563eb' },
          { label: 'Đã phát hành', value: surveys.filter((s) => s.status === 'published').length, color: '#16a34a' },
          { label: 'Bản nháp', value: surveys.filter((s) => s.status === 'draft').length, color: '#6b7280' },
          { label: 'Phản hồi', value: surveys.reduce((sum, s) => sum + s.responses.length, 0), color: '#ea580c' },
        ].map((stat) => (
          <Paper key={stat.label} elevation={0} sx={{ flex: 1, minWidth: 120, p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
            <Typography variant="h4" fontWeight={800} sx={{ color: stat.color }}>{stat.value}</Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>{stat.label}</Typography>
          </Paper>
        ))}
      </Stack>

      {/* Table */}
      <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Box sx={{ p: 2.5 }}>
          <TextField fullWidth size="small" placeholder="Tìm kiếm khảo sát..." value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'text.disabled' }} /></InputAdornment> }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: '#f9fafb' } }}
          />
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: 'text.secondary', fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid', borderColor: 'divider' } }}>
                <TableCell>Tên khảo sát</TableCell>
                <TableCell width={130}>Trạng thái</TableCell>
                <TableCell width={100} align="center">Phản hồi</TableCell>
                <TableCell width={130}>Ngày tạo</TableCell>
                <TableCell width={220} align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                    <SurveyIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1.5 }} />
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                      {search ? 'Không tìm thấy khảo sát phù hợp' : 'Chưa có khảo sát nào'}
                    </Typography>
                    {!search && (
                      <Button variant="outlined" startIcon={<AddIcon />} onClick={() => navigate('/create')} sx={{ mt: 1, textTransform: 'none', borderRadius: 2 }}>
                        Tạo khảo sát đầu tiên
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((s) => (
                <TableRow key={s.id} hover sx={{ '&:last-child td': { border: 0 }, transition: 'background 0.15s' }}>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={600}>{s.title}</Typography>
                    {s.description && <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 300, display: 'block' }}>{s.description}</Typography>}
                  </TableCell>
                  <TableCell>
                    <Chip label={statusChip[s.status].label} color={statusChip[s.status].color} size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" fontWeight={700}>{s.responses.length}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(s.createdAt).toLocaleDateString('vi-VN')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="Chỉnh sửa"><IconButton size="small" onClick={() => navigate(`/edit/${s.id}`)} sx={{ color: 'primary.main' }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      {s.status === 'published' && <Tooltip title="Xem trang điền"><IconButton size="small" onClick={() => window.open(`/fill/${s.id}`, '_blank')} sx={{ color: 'info.main' }}><ViewIcon fontSize="small" /></IconButton></Tooltip>}
                      {s.status === 'draft' && <Tooltip title="Phát hành"><IconButton size="small" onClick={() => handlePublish(s.id)} sx={{ color: 'success.main' }}><PublishIcon fontSize="small" /></IconButton></Tooltip>}
                      {s.status === 'published' && (
                        <>
                          <Tooltip title={copiedId === s.id ? 'Đã sao chép!' : 'Sao chép liên kết'}><IconButton size="small" onClick={() => handleCopy(s)} sx={{ color: copiedId === s.id ? 'success.main' : 'text.secondary' }}><CopyIcon fontSize="small" /></IconButton></Tooltip>
                          <Tooltip title="Đóng khảo sát"><IconButton size="small" onClick={() => closeSurvey(s.id)} sx={{ color: 'warning.main' }}><CloseIcon fontSize="small" /></IconButton></Tooltip>
                        </>
                      )}
                      {s.status === 'closed' && <Tooltip title="Mở lại"><IconButton size="small" onClick={() => reopenSurvey(s.id)} sx={{ color: 'info.main' }}><ReopenIcon fontSize="small" /></IconButton></Tooltip>}
                      <Tooltip title="Xóa"><IconButton size="small" onClick={() => setDeleteId(s.id)} sx={{ color: 'error.main' }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Delete confirm */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>Xác nhận xóa</DialogTitle>
        <DialogContent><Typography>Bạn có chắc chắn muốn xóa khảo sát này? Hành động không thể hoàn tác.</Typography></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteId(null)} sx={{ textTransform: 'none' }}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleDelete} sx={{ textTransform: 'none', borderRadius: 2 }}>Xóa</Button>
        </DialogActions>
      </Dialog>

      {/* Publish success */}
      <Dialog open={!!publishDialog} onClose={() => setPublishDialog(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}><PublishIcon color="success" /><Typography fontWeight={700} variant="h6">Phát hành thành công!</Typography></Stack>
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>Chia sẻ liên kết bên dưới để thu thập phản hồi:</Typography>
          <TextField fullWidth value={publishDialog?.publicUrl || ''} InputProps={{ readOnly: true, endAdornment: (
            <Button size="small" onClick={() => publishDialog && handleCopy(publishDialog)} sx={{ textTransform: 'none', fontWeight: 600 }}>
              {copiedId === publishDialog?.id ? 'Đã sao chép!' : 'Sao chép'}
            </Button>
          ) }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: (t) => alpha(t.palette.primary.main, 0.04) } }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPublishDialog(null)} sx={{ textTransform: 'none' }}>Đóng</Button>
          <Button variant="contained" onClick={() => publishDialog && window.open(`/fill/${publishDialog.id}`, '_blank')} sx={{ textTransform: 'none', borderRadius: 2 }}>Mở trang điền</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
