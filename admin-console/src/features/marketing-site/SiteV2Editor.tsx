import { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TranslateIcon from '@mui/icons-material/Translate';
import {
  MARKETING_COPY_FIELDS,
  MARKETING_SECTION_IDS,
  MARKETING_SOCIAL_NETWORKS,
  type LocalizedText,
  type MarketingSectionId,
  type MarketingSectionSetting,
  type MarketingSitePayload,
} from '@shared/marketing-site-types';
import { translateMarketingFields } from '../../api/api';

const SECTION_LABELS: Record<MarketingSectionId, string> = {
  hero: 'Hero',
  metrics: 'Key figures',
  film: 'Product film',
  features: 'Features',
  showcase: 'Phone and watch showcase',
  pricing: 'Pricing',
  b2b: 'B2B / Enterprise',
  partners: 'Partners',
  reviews: 'Reviews',
  news: 'News',
  team: 'Team',
  contact: 'Contact',
};

const LOCALES = ['fr', 'it', 'es', 'hy'] as const;

interface Props {
  payload: MarketingSitePayload;
  setPayload: (p: MarketingSitePayload) => void;
  uploadField: (setter: (url: string) => void) => Promise<void>;
  onMessage: (m: { type: 'ok' | 'error'; text: string }) => void;
}

/** The full section list in the saved order, with any missing sections appended (visible). */
function resolveSections(payload: MarketingSitePayload): MarketingSectionSetting[] {
  const known = new Set<string>(MARKETING_SECTION_IDS);
  const saved = (payload.sections ?? []).filter((s) => known.has(s.id));
  const seen = new Set(saved.map((s) => s.id));
  return [...saved, ...MARKETING_SECTION_IDS.filter((id) => !seen.has(id)).map((id) => ({ id, visible: true }))];
}

function setEn(text: LocalizedText | undefined, en: string): LocalizedText {
  return { ...(text ?? {}), en };
}

function Section({ title, hint, children, defaultExpanded = false }: { title: string; hint?: string; children: React.ReactNode; defaultExpanded?: boolean }) {
  return (
    <Accordion defaultExpanded={defaultExpanded} disableGutters sx={{ mb: 1 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box>
          <Typography variant="subtitle1" fontWeight={600}>
            {title}
          </Typography>
          {hint && (
            <Typography variant="body2" color="text.secondary">
              {hint}
            </Typography>
          )}
        </Box>
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  );
}

function move<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Editor for the redesigned site: structure, copy, links, navigation, social, SEO, media. */
export default function SiteV2Editor({ payload, setPayload, uploadField, onMessage }: Props) {
  const [translating, setTranslating] = useState(false);
  const sections = resolveSections(payload);
  const copy = payload.copy ?? {};
  const groups = Array.from(new Set(MARKETING_COPY_FIELDS.map((f) => f.section)));

  const update = (patch: Partial<MarketingSitePayload>) => setPayload({ ...payload, ...patch });

  const translateAll = async () => {
    const fields: Record<string, string> = {};
    for (const [key, text] of Object.entries(copy)) if (text?.en?.trim()) fields[`copy:${key}`] = text.en;
    (payload.navItems ?? []).forEach((n, i) => n.label?.en?.trim() && (fields[`nav:${i}`] = n.label.en));
    (payload.metrics ?? []).forEach((m, i) => m.label?.en?.trim() && (fields[`metric:${i}`] = m.label.en));
    if (payload.seo?.title?.en?.trim()) fields['seo:title'] = payload.seo.title.en;
    if (payload.seo?.description?.en?.trim()) fields['seo:description'] = payload.seo.description.en;
    if (!Object.keys(fields).length) {
      onMessage({ type: 'error', text: 'Nothing to translate yet: fill in some English copy first.' });
      return;
    }
    setTranslating(true);
    try {
      const { data } = await translateMarketingFields(fields);
      const next: MarketingSitePayload = {
        ...payload,
        copy: { ...copy },
        navItems: (payload.navItems ?? []).map((n) => ({ ...n, label: { ...n.label } })),
        metrics: (payload.metrics ?? []).map((m) => ({ ...m, label: { ...m.label } })),
        seo: { ...(payload.seo ?? {}), title: { ...(payload.seo?.title ?? {}) }, description: { ...(payload.seo?.description ?? {}) } },
      };
      for (const loc of LOCALES) {
        const map = data.locales[loc];
        if (!map) continue;
        for (const [k, v] of Object.entries(map)) {
          if (typeof v !== 'string' || !v.trim()) continue;
          const [kind, rest] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
          if (kind === 'copy') next.copy![rest] = { ...(next.copy![rest] ?? {}), [loc]: v };
          if (kind === 'nav' && next.navItems![Number(rest)]) next.navItems![Number(rest)].label[loc] = v;
          if (kind === 'metric' && next.metrics![Number(rest)]) next.metrics![Number(rest)].label[loc] = v;
          if (kind === 'seo' && rest === 'title') next.seo!.title![loc] = v;
          if (kind === 'seo' && rest === 'description') next.seo!.description![loc] = v;
        }
      }
      setPayload(next);
      onMessage({ type: 'ok', text: 'Copy, navigation, figures and SEO translated to French, Italian, Spanish and Armenian. Review, then save.' });
    } catch (e) {
      onMessage({ type: 'error', text: e instanceof Error ? e.message : 'Translation failed' });
    } finally {
      setTranslating(false);
    }
  };

  const urlRow = (label: string, value: string | undefined, onChange: (v: string) => void, upload = false, hint?: string) => (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1.5 }} alignItems={{ sm: 'center' }}>
      <TextField fullWidth size="small" label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} helperText={hint} />
      {upload && (
        <Button variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => void uploadField(onChange)} sx={{ flexShrink: 0 }}>
          Upload
        </Button>
      )}
    </Stack>
  );

  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }} flexWrap="wrap" gap={1}>
        <Typography variant="h6">Website layout and content</Typography>
        <Button startIcon={<TranslateIcon />} variant="outlined" disabled={translating} onClick={() => void translateAll()}>
          {translating ? 'Translating…' : 'AI translate copy, menu, figures, SEO (EN → FR, IT, ES, HY)'}
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Empty fields and empty lists keep the built-in, already translated website text.
      </Typography>

      <Section title="Sections: order and visibility" hint="Change the order with the arrows; switch a section off to hide it." defaultExpanded>
        {sections.map((s, i) => (
          <Stack key={s.id} direction="row" alignItems="center" spacing={1} sx={{ py: 0.5, borderBottom: 1, borderColor: 'divider' }}>
            <Typography sx={{ width: 28 }} color="text.secondary">
              {i + 1}
            </Typography>
            <Typography sx={{ flex: 1 }}>{SECTION_LABELS[s.id]}</Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={s.visible}
                  onChange={(e) => {
                    const next = sections.map((x) => (x.id === s.id ? { ...x, visible: e.target.checked } : x));
                    update({ sections: next });
                  }}
                />
              }
              label={s.visible ? 'Visible' : 'Hidden'}
            />
            <Tooltip title="Move up">
              <span>
                <IconButton aria-label={`Move ${SECTION_LABELS[s.id]} up`} disabled={i === 0} onClick={() => update({ sections: move(sections, i, -1) })}>
                  <ArrowUpwardIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Move down">
              <span>
                <IconButton
                  aria-label={`Move ${SECTION_LABELS[s.id]} down`}
                  disabled={i === sections.length - 1}
                  onClick={() => update({ sections: move(sections, i, 1) })}
                >
                  <ArrowDownwardIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        ))}
        <Button sx={{ mt: 1 }} onClick={() => update({ sections: MARKETING_SECTION_IDS.map((id) => ({ id, visible: true })) })}>
          Restore default order
        </Button>
      </Section>

      <Section title="Headlines and descriptions" hint="Section titles, accents, subtitles and buttons (English). Use AI translate for the other languages.">
        {groups.map((g) => (
          <Box key={g} sx={{ mb: 2 }}>
            <Typography variant="overline" color="text.secondary">
              {g}
            </Typography>
            {MARKETING_COPY_FIELDS.filter((f) => f.section === g).map((f) => (
              <TextField
                key={f.key}
                fullWidth
                size="small"
                sx={{ mb: 1 }}
                label={`${f.label} (EN)`}
                multiline={f.multiline}
                minRows={f.multiline ? 2 : undefined}
                value={copy[f.key]?.en ?? ''}
                placeholder="Built-in text"
                onChange={(e) => update({ copy: { ...copy, [f.key]: setEn(copy[f.key], e.target.value) } })}
              />
            ))}
          </Box>
        ))}
      </Section>

      <Section title="Calls to action and store links" hint="Used by every App Store, Google Play, Garmin and manual button.">
        {urlRow('App Store URL', payload.storeLinks?.appStore, (v) => update({ storeLinks: { ...payload.storeLinks, appStore: v } }))}
        {urlRow('Google Play URL', payload.storeLinks?.googlePlay, (v) => update({ storeLinks: { ...payload.storeLinks, googlePlay: v } }))}
        {urlRow('Garmin Connect IQ URL', payload.storeLinks?.garmin, (v) => update({ storeLinks: { ...payload.storeLinks, garmin: v } }))}
        {urlRow('User manual (PDF) URL', payload.storeLinks?.userManual, (v) => update({ storeLinks: { ...payload.storeLinks, userManual: v } }))}
      </Section>

      <Section title="Navigation" hint="Leave empty for the default menu. Links: #features, #pricing, #b2b, #reviews, #news, #team, #contact, or a page such as /news.">
        {(payload.navItems ?? []).map((n, i) => (
          <Stack key={i} direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }} alignItems={{ sm: 'center' }}>
            <TextField
              size="small"
              label="Label (EN)"
              value={n.label?.en ?? ''}
              onChange={(e) => {
                const list = [...(payload.navItems ?? [])];
                list[i] = { ...n, label: setEn(n.label, e.target.value) };
                update({ navItems: list });
              }}
            />
            <TextField
              size="small"
              label="Link"
              sx={{ flex: 1 }}
              value={n.href}
              onChange={(e) => {
                const list = [...(payload.navItems ?? [])];
                list[i] = { ...n, href: e.target.value };
                update({ navItems: list });
              }}
            />
            <IconButton aria-label="Move up" disabled={i === 0} onClick={() => update({ navItems: move(payload.navItems ?? [], i, -1) })}>
              <ArrowUpwardIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label="Move down"
              disabled={i === (payload.navItems ?? []).length - 1}
              onClick={() => update({ navItems: move(payload.navItems ?? [], i, 1) })}
            >
              <ArrowDownwardIcon fontSize="small" />
            </IconButton>
            <IconButton aria-label="Delete menu item" onClick={() => update({ navItems: (payload.navItems ?? []).filter((_, j) => j !== i) })}>
              <DeleteOutlineIcon />
            </IconButton>
          </Stack>
        ))}
        <Button startIcon={<AddIcon />} onClick={() => update({ navItems: [...(payload.navItems ?? []), { label: { en: '' }, href: '#' }] })}>
          Add menu item
        </Button>
      </Section>

      <Section title="Social media links" hint="Shown in the footer and contact section. Leave empty for the defaults (Instagram @ballistiq.xyz, Facebook, LinkedIn, WhatsApp).">
        {(payload.socialLinks ?? []).map((l, i) => (
          <Stack key={i} direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }} alignItems={{ sm: 'center' }}>
            <TextField
              select
              size="small"
              label="Network"
              sx={{ minWidth: 160 }}
              value={l.network}
              onChange={(e) => {
                const list = [...(payload.socialLinks ?? [])];
                list[i] = { ...l, network: e.target.value as (typeof MARKETING_SOCIAL_NETWORKS)[number] };
                update({ socialLinks: list });
              }}
            >
              {MARKETING_SOCIAL_NETWORKS.map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="URL"
              sx={{ flex: 1 }}
              value={l.url}
              onChange={(e) => {
                const list = [...(payload.socialLinks ?? [])];
                list[i] = { ...l, url: e.target.value };
                update({ socialLinks: list });
              }}
            />
            <IconButton aria-label="Delete social link" onClick={() => update({ socialLinks: (payload.socialLinks ?? []).filter((_, j) => j !== i) })}>
              <DeleteOutlineIcon />
            </IconButton>
          </Stack>
        ))}
        <Button startIcon={<AddIcon />} onClick={() => update({ socialLinks: [...(payload.socialLinks ?? []), { network: 'instagram', url: '' }] })}>
          Add social link
        </Button>
      </Section>

      <Section title="Key figures" hint="The figures under the hero. Leave empty for the built-in figures: 99% accuracy, the number of reticles in the database, and the average app rating from the Reviews card.">
        {(payload.metrics ?? []).map((m, i) => (
          <Stack key={i} direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }} alignItems={{ sm: 'center' }}>
            <TextField
              size="small"
              label="Value"
              sx={{ width: { sm: 140 } }}
              value={m.value}
              onChange={(e) => {
                const list = [...(payload.metrics ?? [])];
                list[i] = { ...m, value: e.target.value };
                update({ metrics: list });
              }}
            />
            <TextField
              size="small"
              label="Label (EN)"
              sx={{ flex: 1 }}
              value={m.label?.en ?? ''}
              onChange={(e) => {
                const list = [...(payload.metrics ?? [])];
                list[i] = { ...m, label: setEn(m.label, e.target.value) };
                update({ metrics: list });
              }}
            />
            <IconButton aria-label="Delete figure" onClick={() => update({ metrics: (payload.metrics ?? []).filter((_, j) => j !== i) })}>
              <DeleteOutlineIcon />
            </IconButton>
          </Stack>
        ))}
        <Button startIcon={<AddIcon />} onClick={() => update({ metrics: [...(payload.metrics ?? []), { value: '', label: { en: '' } }] })}>
          Add figure
        </Button>
      </Section>

      <Section title="Images and video" hint="Product film, its poster, and the phone and watch showcase image.">
        {urlRow('YouTube video ID', payload.heroVideo?.youtubeId, (v) => update({ heroVideo: { ...payload.heroVideo, youtubeId: v } }), false, 'For https://youtu.be/J4DlqiyZ69U the ID is J4DlqiyZ69U.')}
        {urlRow('Video poster image URL', payload.heroVideo?.posterImageUrl, (v) => update({ heroVideo: { ...payload.heroVideo, posterImageUrl: v } }), true, 'Recommended 1920×1080 (16:9).')}
        {urlRow('Showcase image URL', payload.showcaseImageUrl, (v) => update({ showcaseImageUrl: v }), true, 'Recommended 2400×1100, transparent or black background.')}
      </Section>

      <Section title="Partners" hint="Leave empty for Kestrel Instruments and Calypso Instruments.">
        {(payload.partners ?? []).map((p, i) => (
          <Box key={i} sx={{ mb: 2, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }}>
              <TextField
                size="small"
                label="Name"
                value={p.name}
                onChange={(e) => {
                  const list = [...(payload.partners ?? [])];
                  list[i] = { ...p, name: e.target.value };
                  update({ partners: list });
                }}
              />
              <TextField
                size="small"
                label="Website"
                sx={{ flex: 1 }}
                value={p.href}
                onChange={(e) => {
                  const list = [...(payload.partners ?? [])];
                  list[i] = { ...p, href: e.target.value };
                  update({ partners: list });
                }}
              />
              <IconButton aria-label="Delete partner" onClick={() => update({ partners: (payload.partners ?? []).filter((_, j) => j !== i) })}>
                <DeleteOutlineIcon />
              </IconButton>
            </Stack>
            {urlRow('Logo URL (light surfaces)', p.logoUrl, (v) => {
              const list = [...(payload.partners ?? [])];
              list[i] = { ...p, logoUrl: v };
              update({ partners: list });
            }, true)}
            {urlRow('Logo URL for dark surfaces (optional)', p.logoDarkUrl, (v) => {
              const list = [...(payload.partners ?? [])];
              list[i] = { ...p, logoDarkUrl: v };
              update({ partners: list });
            }, true)}
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={() => update({ partners: [...(payload.partners ?? []), { name: '', href: '', logoUrl: '' }] })}>
          Add partner
        </Button>
      </Section>

      <Section title="SEO" hint="Homepage title, description, keywords and social share image. Empty keeps the current SEO text.">
        <TextField
          fullWidth
          size="small"
          sx={{ mb: 1.5 }}
          label="Page title (EN)"
          value={payload.seo?.title?.en ?? ''}
          onChange={(e) => update({ seo: { ...payload.seo, title: setEn(payload.seo?.title, e.target.value) } })}
          helperText={`${(payload.seo?.title?.en ?? '').length} characters; aim for 50–60.`}
        />
        <TextField
          fullWidth
          size="small"
          sx={{ mb: 1.5 }}
          multiline
          minRows={2}
          label="Meta description (EN)"
          value={payload.seo?.description?.en ?? ''}
          onChange={(e) => update({ seo: { ...payload.seo, description: setEn(payload.seo?.description, e.target.value) } })}
          helperText={`${(payload.seo?.description?.en ?? '').length} characters; aim for 140–160.`}
        />
        <TextField
          fullWidth
          size="small"
          sx={{ mb: 1.5 }}
          label="Keywords (comma separated)"
          value={payload.seo?.keywords ?? ''}
          onChange={(e) => update({ seo: { ...payload.seo, keywords: e.target.value } })}
        />
        {urlRow('Social share image URL', payload.seo?.ogImageUrl, (v) => update({ seo: { ...payload.seo, ogImageUrl: v } }), true, 'Recommended 1200×630.')}
        <Typography variant="body2" color="text.secondary">
          Search engines that do not run JavaScript keep reading the built-in title and description in the page head.
        </Typography>
      </Section>
    </Box>
  );
}
