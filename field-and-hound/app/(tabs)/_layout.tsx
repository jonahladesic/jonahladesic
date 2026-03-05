import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Colors from '../../constants/Colors';

// Custom tab bar icon using simple text/emoji symbols in vintage style
function TabIcon({
  label,
  symbol,
  focused,
}: {
  label: string;
  symbol: string;
  focused: boolean;
}) {
  return (
    <View style={styles.tabItem}>
      <Text style={[styles.symbol, focused && styles.symbolActive]}>{symbol}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Home" symbol="⌂" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="hunt"
        options={{
          title: 'Hunt',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Hunt" symbol="◎" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="breeds"
        options={{
          title: 'Registry',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Registry" symbol="≡" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="quiz"
        options={{
          title: 'Quiz',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Quiz" symbol="?" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Board',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Board" symbol="★" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.creamLight,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: Platform.OS === 'ios' ? 80 : 64,
    paddingBottom: Platform.OS === 'ios' ? 20 : 4,
    elevation: 0,
    shadowColor: Colors.inkDark,
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    gap: 2,
  },
  symbol: {
    fontSize: 20,
    color: Colors.inkLight,
  },
  symbolActive: {
    color: Colors.forest,
  },
  tabLabel: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: Colors.inkLight,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: Colors.forest,
  },
});
