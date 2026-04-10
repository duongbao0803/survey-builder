import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, Card, CircularProgress, Typography } from '@mui/material';
import {
  CheckCircleOutline as DoneIcon,
  ErrorOutline as ErrorIcon,
  Assignment as SurveyIcon,
} from '@mui/icons-material';
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useSurveyStore, ISurvey } from '@/store/survey-store';
import { SURVEY_THEME } from '@/config/surveyjs-setup';

export default function FillPage() {
  const { id } = useParams();
  const { surveys, addResponse } = useSurveyStore();
  const survey = surveys.find((s) => s.id === id);
  const [state, setState] = useState<'loading' | 'notfound' | 'closed' | 'fill' | 'done'>('loading');

  useEffect(() => {
    // Wait for persist rehydration
    const timer = setTimeout(() => {
      if (!survey) setState('notfound');
      else if (survey.status === 'closed') setState('closed');
      else setState('fill');
    }, 100);
    return () => clearTimeout(timer);
  }, [survey]);

  const model = useMemo(() => {
    if (!survey || state !== 'fill') return null;
    const m = new Model(survey.schema);
    m.locale = 'vi';
    try { m.applyTheme?.(SURVEY_THEME as any); } catch {}
    m.onComplete.add((sender) => {
      addResponse(survey.id, sender.data);
      setState('done');
    });
    return m;
  }, [survey, state]);

  const Center = ({ children }: { children: React.ReactNode }) => (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f7fa', p: 2 }}>
      <Card elevation={0} sx={{ maxWidth: 500, width: '100%', p: 5, textAlign: 'center', borderRadius: 4, border: '1px solid #e5e7eb' }}>
        {children}
      </Card>
    </Box>
  );

  if (state === 'loading') return <Center><CircularProgress sx={{ mb: 2 }} /><Typography color="text.secondary">Đang tải khảo sát...</Typography></Center>;
  if (state === 'notfound') return <Center><ErrorIcon sx={{ fontSize: 60, color: 'error.main', mb: 2 }} /><Typography variant="h5" fontWeight={700} gutterBottom>Không tìm thấy</Typography><Typography color="text.secondary">Liên kết không hợp lệ hoặc khảo sát đã bị xóa.</Typography></Center>;
  if (state === 'closed') return <Center><SurveyIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} /><Typography variant="h5" fontWeight={700} gutterBottom>Khảo sát đã đóng</Typography><Typography color="text.secondary">Khảo sát này không còn nhận phản hồi.</Typography></Center>;
  if (state === 'done') return (
    <Center>
      <DoneIcon sx={{ fontSize: 72, color: 'success.main', mb: 2 }} />
      <Typography variant="h4" fontWeight={800} gutterBottom>Cảm ơn bạn!</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Phản hồi của bạn đã được ghi nhận.</Typography>
      <Button variant="outlined" onClick={() => setState('fill')} sx={{ textTransform: 'none', borderRadius: 2.5 }}>Gửi phản hồi khác</Button>
    </Center>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', py: 4, px: 2 }}>
      {/* Header card */}
      <Box sx={{ maxWidth: 860, mx: 'auto', mb: 3 }}>
        <Card elevation={0} sx={{ p: 3.5, borderRadius: 3, borderTop: '4px solid #2563eb', border: '1px solid #e5e7eb', borderTopColor: '#2563eb' }}>
          <Typography variant="h5" fontWeight={800} gutterBottom>{survey?.title}</Typography>
          {survey?.description && <Typography variant="body1" color="text.secondary">{survey.description}</Typography>}
        </Card>
      </Box>

      {/* SurveyJS Renderer */}
      <Box sx={{
        maxWidth: 860, mx: 'auto',
        '& .sd-root-modern': { borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb' },
        '& .sd-page': { p: '24px !important' },
        '& .sd-btn': { borderRadius: '10px !important', fontWeight: '600 !important', textTransform: 'none !important', px: '28px !important', py: '10px !important' },
        '& .sd-btn--action': { background: '#2563eb !important' },
        '& .sd-btn--navigation': { borderRadius: '10px !important' },
      }}>
        {model && <Survey model={model} />}
      </Box>

      <Box sx={{ maxWidth: 860, mx: 'auto', mt: 4, textAlign: 'center' }}>
        <Typography variant="caption" color="text.disabled">Được tạo bằng Survey Builder</Typography>
      </Box>
    </Box>
  );
}
