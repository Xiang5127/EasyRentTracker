import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';

import { RoomForm } from '@/components/RoomForm';
import { deleteRoom, getRoom, updateRoom } from '@/db/rooms';
import { roomToInput, type RoomInput } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';

export default function EditRoomScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = Number(id);

  const [initial, setInitial] = React.useState<RoomInput | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    (async () => {
      const room = await getRoom(db, roomId);
      if (!active) return;
      setInitial(room ? roomToInput(room) : null);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [db, roomId]);

  async function handleSubmit(input: RoomInput) {
    setSubmitting(true);
    try {
      await updateRoom(db, roomId, input);
      router.replace({ pathname: '/room/[id]', params: { id: String(roomId) } });
    } catch (e) {
      console.error(e);
      Alert.alert('Update failed', 'Could not update this room. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete() {
    Alert.alert('Delete room', 'This permanently removes the room. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteRoom(db, roomId);
          router.dismissAll();
          router.replace('/rooms');
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!initial) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <Text style={{ color: theme.text }}>Room not found.</Text>
      </View>
    );
  }

  return (
    <RoomForm
      initial={initial}
      submitLabel="Update room"
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      submitting={submitting}
    />
  );
}
