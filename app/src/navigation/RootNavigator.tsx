import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AnalysesScreen } from '../screens/AnalysesScreen';
import { CustomStockEditorScreen } from '../screens/CustomStockEditorScreen';
import { FormulaInfoScreen } from '../screens/FormulaInfoScreen';
import { FormulasScreen } from '../screens/FormulasScreen';
import { PositionEditorScreen } from '../screens/PositionEditorScreen';
import { PositionsListScreen } from '../screens/PositionsListScreen';
import { SalesScreen } from '../screens/SalesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StockPickerScreen } from '../screens/StockPickerScreen';
import { useTheme, type Palette } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** React Navigation colours from the active palette, so headers follow light/dark. */
function navTheme(p: Palette): Theme {
  const base = p.name === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: p.colors.primary,
      background: p.colors.bg,
      card: p.colors.card,
      text: p.colors.text,
      border: p.colors.border,
      notification: p.colors.danger,
    },
  };
}

export function RootNavigator() {
  const palette = useTheme();
  return (
    <NavigationContainer theme={navTheme(palette)}>
      <Stack.Navigator initialRouteName="PositionsList">
        <Stack.Screen
          name="PositionsList"
          component={PositionsListScreen}
          options={{ title: 'Stock Projections' }}
        />
        <Stack.Screen
          name="PositionEditor"
          component={PositionEditorScreen}
          options={{ title: 'Edit position' }}
        />
        <Stack.Screen name="Analyses" component={AnalysesScreen} options={{ title: 'Analyses' }} />
        <Stack.Screen name="Sales" component={SalesScreen} options={{ title: 'Sales & what-if' }} />
        <Stack.Screen
          name="FormulaInfo"
          component={FormulaInfoScreen}
          options={{ title: 'Formulas & legend' }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        <Stack.Screen name="Formulas" component={FormulasScreen} options={{ title: 'Formulas' }} />
        <Stack.Screen
          name="StockPicker"
          component={StockPickerScreen}
          options={{ title: 'Stocks' }}
        />
        <Stack.Screen
          name="CustomStockEditor"
          component={CustomStockEditorScreen}
          options={{ title: 'Your stock' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
