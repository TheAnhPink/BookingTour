import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Platform,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  placeholder?: string;
  hasError?: boolean;
  minYear?: number;
  maxYear?: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

function parseDateParts(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec((value || '').trim());
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

export default function DatePickerField({
  value,
  onChange,
  placeholder = 'Chọn ngày',
  hasError = false,
  minYear = 1940,
  maxYear = new Date().getFullYear() + 5,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const initial = parseDateParts(value);
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [day, setDay] = useState(initial.day);

  // Trên Web: dùng trực tiếp input type="date" của trình duyệt
  if (Platform.OS === 'web') {
    const cleanVal = value ? String(value).slice(0, 10) : '';
    return React.createElement('input', {
      type: 'date',
      value: cleanVal,
      onChange: (e: any) => onChange(e.target.value),
      style: {
        width: '100%',
        height: 42,
        padding: '0 12px',
        borderRadius: 8,
        border: `1px solid ${hasError ? '#dc2626' : '#cbd5e1'}`,
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontSize: 14,
        fontFamily: 'inherit',
        boxSizing: 'border-box',
        outline: 'none',
      },
    });
  }

  // Trên Mobile: mở modal chọn Ngày / Tháng / Năm
  const openModal = () => {
    const parts = parseDateParts(value);
    const clampedYear = Math.min(Math.max(parts.year, minYear), maxYear);
    setYear(clampedYear);
    setMonth(parts.month);
    setDay(Math.min(parts.day, daysInMonth(clampedYear, parts.month)));
    setOpen(true);
  };

  const maxDay = daysInMonth(year, month);
  const safeDay = Math.min(day, maxDay);

  const years: number[] = [];
  for (let y = maxYear; y >= minYear; y--) years.push(y);

  const displayText = value
    ? (() => {
        const p = parseDateParts(value);
        return `${pad2(p.day)}/${pad2(p.month)}/${p.year}`;
      })()
    : '';

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, hasError && styles.triggerError]}
        onPress={openModal}
        activeOpacity={0.7}
      >
        <Text style={[styles.triggerText, !displayText && styles.placeholderText]}>
          {displayText || placeholder}
        </Text>
        <Ionicons name="calendar-outline" size={18} color="#64748b" />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Chọn ngày</Text>

            <View style={styles.pickerRow}>
              <View style={styles.pickerCol}>
                <Text style={styles.colLabel}>Ngày</Text>
                <Picker selectedValue={safeDay} onValueChange={(v) => setDay(Number(v))}>
                  {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                    <Picker.Item key={d} label={pad2(d)} value={d} />
                  ))}
                </Picker>
              </View>

              <View style={styles.pickerCol}>
                <Text style={styles.colLabel}>Tháng</Text>
                <Picker selectedValue={month} onValueChange={(v) => setMonth(Number(v))}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <Picker.Item key={m} label={`Th${pad2(m)}`} value={m} />
                  ))}
                </Picker>
              </View>

              <View style={styles.pickerCol}>
                <Text style={styles.colLabel}>Năm</Text>
                <Picker selectedValue={year} onValueChange={(v) => setYear(Number(v))}>
                  {years.map((y) => (
                    <Picker.Item key={y} label={String(y)} value={y} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setOpen(false)}>
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={() => {
                  onChange(`${year}-${pad2(month)}-${pad2(safeDay)}`);
                  setOpen(false);
                }}
              >
                <Text style={styles.confirmText}>Chọn ngày</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    height: 42,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerError: { borderColor: '#dc2626' },
  triggerText: { fontSize: 14, color: '#0f172a' },
  placeholderText: { color: '#94a3b8' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
  },
  sheetTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 10, textAlign: 'center' },
  pickerRow: { flexDirection: 'row', gap: 6 },
  pickerCol: { flex: 1 },
  colLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cancelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: { color: '#334155', fontWeight: '600' },
  confirmBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: { color: '#ffffff', fontWeight: '700' },
});
