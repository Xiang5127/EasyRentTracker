import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { Alert } from 'react-native';

import { RoomForm } from '@/components/RoomForm';
import { createRoom } from '@/db/rooms';
import { emptyRoomInput, type RoomInput } from '@/db/types';

export default function NewRoomScreen() {
  const db = useSQLiteContext();
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(input: RoomInput) {
    setSubmitting(true);
    try {
      const id = await createRoom(db, input);
      router.replace({ pathname: '/room/[id]', params: { id: String(id) } });
    } catch (e) {
      console.error(e);
      Alert.alert('Save failed', 'Could not save this room. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RoomForm
      initial={emptyRoomInput()}
      submitLabel="Save room"
      onSubmit={handleSubmit}
      submitting={submitting}
    />
  );
}
