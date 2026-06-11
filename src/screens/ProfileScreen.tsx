import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  AccessibleToggle,
  AppButton,
  AppText,
  AuditCard,
  Card,
  DeviceManagerCard,
  DisclaimerBanner,
  MetricRow,
  ProfileSummary,
  ReportSheet,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatusPill,
} from '@/components';
import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';
import { formatDateTime } from '@/utils';

const REMINDER_ICON: Record<string, string> = { insulin: '💉', meal: '🍽️', review: '📋', custom: '🔔' };

/** Tela de perfil/configurações do usuário. */
export function ProfileScreen() {
  const { state, profile, reminders, toggle, toggleReminder, updateProfile, resetLocalData, restoreDemo } = useApp();
  const s = state.settings;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [diabetesType, setDiabetesType] = useState(profile.diabetesType ?? '');
  const [unit, setUnit] = useState(profile.insulinUnitLabel);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const startEdit = () => {
    setName(profile.name);
    setDiabetesType(profile.diabetesType ?? '');
    setUnit(profile.insulinUnitLabel);
    setEditing(true);
  };
  const saveEdit = () => {
    updateProfile({ name: name.trim() || profile.name, diabetesType: diabetesType.trim() || undefined, insulinUnitLabel: unit.trim() || profile.insulinUnitLabel });
    setEditing(false);
  };

  return (
    <ScreenContainer
      hero={
        <ScreenHero
          eyebrow="SUA CONTA"
          title="Perfil"
          subtitle="Suas informações, preferências e acessibilidade em um só lugar."
        />
      }
    >
      <ProfileSummary profile={profile} />

      {/* Editar perfil */}
      <SectionHeader
        title="Dados pessoais"
        icon="🧑"
        iconTone="primary"
        actionLabel={editing ? undefined : 'Editar'}
        onActionPress={startEdit}
      />
      {editing ? (
        <Card>
          <AppText variant="overline">Nome</AppText>
          <TextInput value={name} onChangeText={setName} style={styles.input} accessibilityLabel="Nome" placeholderTextColor={colors.textMuted} />
          <AppText variant="overline">Tipo de diabetes (texto livre)</AppText>
          <TextInput value={diabetesType} onChangeText={setDiabetesType} style={styles.input} accessibilityLabel="Tipo de diabetes" placeholder="Ex.: Tipo 1" placeholderTextColor={colors.textMuted} />
          <AppText variant="overline">Unidade de insulina</AppText>
          <TextInput value={unit} onChangeText={setUnit} style={styles.input} accessibilityLabel="Unidade de insulina" placeholder="UI" placeholderTextColor={colors.textMuted} />
          <View style={styles.row}>
            <AppButton label="Salvar" onPress={saveEdit} style={styles.flexBtn} accessibilityLabel="Salvar dados do perfil" />
            <AppButton label="Cancelar" variant="secondary" onPress={() => setEditing(false)} style={styles.flexBtn} accessibilityLabel="Cancelar edição" />
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            Apenas dados de identificação e preferência. Nada aqui é orientação médica.
          </AppText>
        </Card>
      ) : (
        <Card>
          <MetricRow icon="🧑" label="Nome" value={profile.name} />
          <MetricRow icon="🩸" label="Tipo de diabetes" value={profile.diabetesType ?? '—'} />
          <MetricRow icon="💧" label="Unidade de insulina" value={profile.insulinUnitLabel} />
          <MetricRow icon="📅" label="Conta criada em" value={formatDateTime(profile.createdAt)} last />
        </Card>
      )}

      {/* Acessibilidade */}
      <SectionHeader title="Acessibilidade" icon="♿" iconTone="info" subtitle="Deixe o app mais confortável para você" />
      <Card>
        <AccessibleToggle
          icon="🔠"
          label="Modo leitura fácil"
          description="Aumenta o tamanho dos textos em todo o app."
          value={s.easyRead}
          onValueChange={() => toggle('easyRead')}
        />
        <AccessibleToggle
          icon="🎬"
          label="Reduzir animações"
          description="Minimiza efeitos de movimento na interface."
          value={s.reduceMotion}
          onValueChange={() => toggle('reduceMotion')}
          last
        />
      </Card>

      {/* Preferências */}
      <SectionHeader title="Preferências" icon="⚙️" iconTone="primary" />
      <Card>
        <AccessibleToggle
          icon="🔔"
          label="Lembretes inteligentes"
          description="Avisos gentis de rotina, sem gerar ruído."
          value={s.reminders}
          onValueChange={() => toggle('reminders')}
          last
        />
      </Card>

      {/* Lembretes configuráveis (persistidos) */}
      <SectionHeader title="Lembretes" icon="⏰" iconTone="accent" subtitle="Avisos de rotina, sem sugestão de dose" />
      <Card>
        {reminders.length === 0 ? (
          <AppText variant="caption" color={colors.textMuted}>
            Nenhum lembrete configurado.
          </AppText>
        ) : (
          reminders.map((r, i) => (
            <AccessibleToggle
              key={r.id}
              icon={REMINDER_ICON[r.type] ?? '🔔'}
              label={r.title}
              description={r.timeLabel}
              value={r.enabled}
              onValueChange={() => toggleReminder(r.id)}
              last={i === reminders.length - 1}
            />
          ))
        )}
      </Card>

      {/* Dispositivos (simulação técnica) */}
      <SectionHeader title="Dispositivos" icon="📶" iconTone="primary" subtitle="Conexão simulada — base para Bluetooth no futuro" />
      <DeviceManagerCard />

      {/* Saúde dos dados (auditoria local) */}
      <SectionHeader title="Saúde dos dados" icon="🩺" iconTone="success" subtitle="Auditoria local · tudo neste dispositivo" />
      <AuditCard />

      {/* Privacidade e segurança */}
      <SectionHeader title="Privacidade e segurança" icon="🔒" iconTone="success" />
      <Card>
        <AccessibleToggle
          icon="🔒"
          label="Manter dados só neste dispositivo"
          description="Nada é enviado para fora sem você permitir."
          value={s.localOnly}
          onValueChange={() => toggle('localOnly')}
        />
        <AccessibleToggle
          icon="🩺"
          label="Compartilhar com a equipe de saúde"
          description="Você decide o que mostrar e quando."
          value={s.shareWithTeam}
          onValueChange={() => toggle('shareWithTeam')}
          last
        />
        <View style={styles.divider} />
        <AppButton
          label="Exportar relatório local"
          icon="🧾"
          variant="secondary"
          fullWidth
          onPress={() => setReportOpen(true)}
          accessibilityLabel="Exportar relatório local"
          accessibilityHint="Abre um resumo em texto para copiar como backup"
        />
      </Card>

      {/* Dados de demonstração e reset */}
      <SectionHeader title="Dados e demonstração" icon="🧪" iconTone="info" subtitle="Tudo fica apenas neste dispositivo" />
      <Card>
        <View style={styles.statusRow}>
          <StatusPill
            tone={s.demoMode ? 'info' : 'neutral'}
            icon={s.demoMode ? '🧪' : '📭'}
            label={s.demoMode ? 'Dados de demonstração' : 'Estado limpo (sem dados)'}
          />
        </View>

        {/* Restaurar dados de demonstração (com confirmação) */}
        <AppText variant="bodyStrong">Restaurar dados de demonstração</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Recarrega dados fictícios (registros, alertas, perfil e dispositivo de exemplo) para apresentação e testes. Substitui o que estiver salvo agora.
        </AppText>
        {confirmRestore ? (
          <View style={styles.row}>
            <AppButton
              label="Confirmar restauração"
              onPress={() => {
                restoreDemo();
                setConfirmRestore(false);
              }}
              style={styles.flexBtn}
              accessibilityLabel="Confirmar restauração dos dados de demonstração"
            />
            <AppButton label="Cancelar" variant="secondary" onPress={() => setConfirmRestore(false)} style={styles.flexBtn} accessibilityLabel="Cancelar restauração" />
          </View>
        ) : (
          <AppButton
            label="Restaurar dados de demonstração"
            icon="🔄"
            variant="secondary"
            fullWidth
            onPress={() => {
              setConfirmReset(false);
              setConfirmRestore(true);
            }}
            accessibilityLabel="Restaurar dados de demonstração"
            accessibilityHint="Pede confirmação antes de recarregar os dados fictícios"
          />
        )}

        <View style={styles.divider} />

        {/* Apagar dados locais (com confirmação) */}
        <AppText variant="bodyStrong" color={colors.danger}>
          Apagar dados locais
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Limpa o estado salvo neste dispositivo (registros, alertas, lembretes, perfil e dispositivos), deixando o app vazio. Você sempre pode tocar em “Restaurar dados de demonstração” depois.
        </AppText>
        {confirmReset ? (
          <View style={styles.row}>
            <AppButton
              label="Confirmar exclusão"
              variant="accent"
              onPress={() => {
                resetLocalData();
                setConfirmReset(false);
              }}
              style={styles.flexBtn}
              accessibilityLabel="Confirmar exclusão de todos os dados locais"
            />
            <AppButton label="Cancelar" variant="secondary" onPress={() => setConfirmReset(false)} style={styles.flexBtn} accessibilityLabel="Cancelar exclusão" />
          </View>
        ) : (
          <AppButton
            label="Apagar dados locais"
            icon="🗑️"
            variant="ghost"
            fullWidth
            onPress={() => {
              setConfirmRestore(false);
              setConfirmReset(true);
            }}
            accessibilityLabel="Apagar dados locais"
            accessibilityHint="Pede confirmação antes de apagar tudo"
          />
        )}
      </Card>

      <View style={styles.footer}>
        <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
          Aequus · protótipo educativo · v0.3
        </AppText>
      </View>

      <DisclaimerBanner />

      <ReportSheet visible={reportOpen} onClose={() => setReportOpen(false)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    fontSize: 15,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  flexBtn: { flex: 1 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xs },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.sm },
  footer: { alignItems: 'center', paddingTop: spacing.xs },
  footerText: { textAlign: 'center' },
});
