import { useRef } from 'react';
import { StyleSheet, Text, type TextInputInstance, View } from 'react-native';

import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { FormError } from '../../components/FormError';
import { GoogleLogo } from '../../components/GoogleLogo';
import { OrDivider } from '../../components/OrDivider';
import { Screen } from '../../components/Screen';
import { ScreenHeader } from '../../components/ScreenHeader';
import { TextField } from '../../components/TextField';
import { useGoogleSignIn } from '../../controllers/useGoogleSignIn';
import { useSignUp } from '../../controllers/useSignUp';
import { text } from '../../theme/typography';

export default function RegistroScreen() {
  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    fieldErrors,
    formError,
    loading,
    handleSignUp,
  } = useSignUp();
  const { googleError, googleLoading, handleGoogle } = useGoogleSignIn();
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  return (
    <Screen
      topSpacing={56}
      gap={24}
      footer={<FooterLink question="¿Ya tenés cuenta?" linkText="Ingresá" href="/login" />}
    >
      <ScreenHeader title="Creá tu cuenta" />

      <Text style={text.body}>
        Armá tu cuenta para organizar el casamiento y compartirlo con tus invitados.
      </Text>

      <View style={styles.fields}>
        <TextField
          label="Nombre"
          placeholder="Tu nombre"
          value={name}
          onChangeText={setName}
          error={fieldErrors.name}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          submitBehavior="submit"
        />
        <TextField
          ref={emailRef}
          label="Email"
          placeholder="tu@email.com"
          value={email}
          onChangeText={setEmail}
          error={fieldErrors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          submitBehavior="submit"
        />
        <TextField
          ref={passwordRef}
          label="Contraseña"
          placeholder="Elegí una contraseña"
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={handleSignUp}
        />
      </View>

      <View style={styles.actions}>
        <FormError message={formError ?? googleError} />
        <Button title="Crear cuenta" loading={loading} disabled={googleLoading} onPress={handleSignUp} />
        <OrDivider />
        <Button
          title="Continuar con Google"
          variant="secondary"
          loading={googleLoading}
          disabled={loading}
          onPress={handleGoogle}
          icon={<GoogleLogo />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 16,
  },
  actions: {
    gap: 14,
  },
});
