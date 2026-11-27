import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/Button';
import { FormError } from '../../components/FormError';
import { Screen } from '../../components/Screen';
import { ScreenHeader } from '../../components/ScreenHeader';
import { usePlans } from '../../controllers/usePlans';
import { formatPesos, Plan, planLimitText } from '../../models/Plan';
import { colors } from '../../theme/colors';
import { fonts, radius, text } from '../../theme/typography';

// Paquetes: se abre desde la pestaña Invitación o al compartir el primer link.
// Pantalla sin diseño propio: sigue el estilo de las demás pantallas de la app.
export default function PaquetesScreen() {
  const plans = usePlans();
  const current = plans.info?.current ?? null;
  const currentName = plans.info?.plans.find((plan) => plan.id === current)?.name;
  const allDone = !!plans.info && plans.info.plans.every((plan) => plan.priceToPay === null);

  return (
    <Screen
      topSpacing={56}
      gap={18}
      footer={
        plans.loading || plans.loadError || plans.justPaid || allDone ? null : (
          <View style={styles.footer}>
            <FormError message={plans.payError} />
            <Button
              title={
                plans.selectedPlan?.priceToPay
                  ? `Pagar ${formatPesos(plans.selectedPlan.priceToPay)}`
                  : 'Pagar'
              }
              loading={plans.paying}
              disabled={!plans.canPay}
              onPress={plans.handlePay}
            />
            <Text style={styles.footnote}>El pago se hace con Mercado Pago.</Text>
          </View>
        )
      }
    >
      <ScreenHeader title="Paquetes" showLogo={false} />

      {plans.loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : plans.loadError ? (
        <FormError message={plans.loadError} />
      ) : plans.justPaid ? (
        <>
          <Text style={styles.done}>Ya tenés {currentName}.</Text>
          <Text style={text.body}>Los links de tus invitados están activos: ya los podés enviar.</Text>
          <Button title="Volver" onPress={() => router.back()} />
        </>
      ) : (
        <>
          <Text style={text.body}>
            {current
              ? `Tenés ${currentName}. Si necesitás más lugar, pasá a Wedshare Plus pagando la diferencia.`
              : 'Armar la invitación es gratis. Para enviar los links a tus invitados, elegí un paquete. Se paga una sola vez.'}
          </Text>

          <View style={styles.list} accessibilityRole="radiogroup">
            {plans.info?.plans.map((plan) => (
              <PlanOption
                key={plan.id}
                plan={plan}
                isCurrent={plan.id === current}
                selected={plan.id === plans.selected}
                onSelect={() => plans.setSelected(plan.id)}
              />
            ))}
          </View>

          <Text style={styles.footnote}>
            Los dos incluyen las plantillas, la confirmación por familia, regalos, playlist, historia y
            álbum, el QR de ingreso y los avisos al celular. Tenés {plans.info?.guestCount ?? 0}{' '}
            {plans.info?.guestCount === 1 ? 'persona cargada' : 'personas cargadas'}.
          </Text>
          {plans.tooManyGuests ? (
            <FormError message="Tenés más personas que las que entran en este paquete. Elegí Wedshare Plus." />
          ) : null}
        </>
      )}
    </Screen>
  );
}

function PlanOption({
  plan,
  isCurrent,
  selected,
  onSelect,
}: {
  plan: Plan;
  isCurrent: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const disabled = plan.priceToPay === null;
  const upgrade = !disabled && plan.priceToPay !== plan.price;
  return (
    <Pressable
      onPress={onSelect}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected && !disabled, disabled }}
      style={[styles.option, selected && !disabled && styles.optionSelected, disabled && !isCurrent && styles.optionDisabled]}
    >
      <View style={[styles.radio, selected && !disabled && styles.radioSelected]}>
        {selected && !disabled ? <View style={styles.radioDot} /> : null}
      </View>
      <View style={styles.optionTexts}>
        <Text style={styles.optionName}>{plan.name}</Text>
        <Text style={styles.optionDetail}>{planLimitText(plan)}</Text>
        {isCurrent ? <Text style={styles.current}>Tu paquete</Text> : null}
      </View>
      <View style={styles.prices}>
        <Text style={styles.price}>{formatPesos(upgrade ? plan.priceToPay! : plan.price)}</Text>
        {upgrade ? <Text style={styles.optionDetail}>la diferencia</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 76,
    padding: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
  },
  optionSelected: {
    borderColor: colors.accent,
    borderWidth: 2,
    padding: 15,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  optionTexts: {
    flex: 1,
    gap: 2,
  },
  optionName: {
    fontFamily: fonts.bold,
    fontStyle: 'normal',
    fontSize: 17,
    color: colors.text,
  },
  optionDetail: {
    fontFamily: fonts.regular,
    fontStyle: 'normal',
    fontSize: 14,
    color: colors.textSecondary,
  },
  current: {
    ...text.label,
    color: colors.accentText,
    marginTop: 2,
  },
  prices: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: fonts.bold,
    fontStyle: 'normal',
    fontSize: 18,
    color: colors.text,
  },
  footnote: {
    fontFamily: fonts.regular,
    fontStyle: 'normal',
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  done: {
    ...text.screenTitle,
    fontSize: 22,
  },
  footer: {
    gap: 10,
  },
});
