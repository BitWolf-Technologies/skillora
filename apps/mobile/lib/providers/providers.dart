import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../core/api.dart';

final apiProvider = Provider((ref) => SkilloraApi());
final authProvider =
    StateNotifierProvider<AuthController, AsyncValue<Map<String, dynamic>?>>(
      (ref) => AuthController(ref.read(apiProvider)),
    );

class AuthController extends StateNotifier<AsyncValue<Map<String, dynamic>?>> {
  AuthController(this.api) : super(const AsyncLoading()) {
    api.onUnauthorized = () {
      if (mounted) {
        state = const AsyncData(null);
        unawaited(api.forget());
      }
    };
    restore();
  }
  @override
  void dispose() {
    api.onUnauthorized = null;
    super.dispose();
  }

  final SkilloraApi api;
  Future<void> restore() async {
    try {
      await api.restore();
      final data = await api.get('/auth/me');
      state = AsyncData(Map<String, dynamic>.from(data['user']));
    } catch (_) {
      state = const AsyncData(null);
    }
  }

  Future<void> demo([String role = 'student']) async {
    state = const AsyncLoading();
    try {
      final data = Map<String, dynamic>.from(
        await api.post('/demo', {'role': role}),
      );
      await api.remember(data);
      state = AsyncData(Map<String, dynamic>.from(data['user']));
    } catch (e, s) {
      state = AsyncError(e, s);
    }
  }

  Future<void> role(String role) async {
    final data = await api.post('/demo/role', {'role': role});
    state = AsyncData(Map<String, dynamic>.from(data['user']));
  }

  Future<void> reset() async {
    final data = Map<String, dynamic>.from(
      await api.post('/demo/reset', {'confirm': 'RESET'}),
    );
    await api.remember(data);
    state = AsyncData(Map<String, dynamic>.from(data['user']));
  }

  Future<void> logout() async {
    await api.post('/auth/logout');
    await api.forget();
    state = const AsyncData(null);
  }

  void update(Map<String, dynamic> user) {
    state = AsyncData(user);
  }
}

final themeProvider = StateNotifierProvider<ThemeController, ThemeMode>(
  (ref) => ThemeController(),
);

class ThemeController extends StateNotifier<ThemeMode> {
  ThemeController() : super(ThemeMode.light) {
    load();
  }
  Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    if (mounted) {
      state = p.getBool('skillora-dark') == true
          ? ThemeMode.dark
          : ThemeMode.light;
    }
  }

  Future<void> toggle() async {
    state = state == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    final p = await SharedPreferences.getInstance();
    await p.setBool('skillora-dark', state == ThemeMode.dark);
  }
}

final dashboardProvider = FutureProvider<Map<String, dynamic>>(
  (ref) async =>
      Map<String, dynamic>.from(await ref.watch(apiProvider).get('/dashboard')),
);
final learningProvider = FutureProvider<List<dynamic>>(
  (ref) async => List.from(await ref.watch(apiProvider).get('/learning')),
);
final categoryProvider = FutureProvider<List<dynamic>>(
  (ref) async => List.from(await ref.watch(apiProvider).get('/categories')),
);
final courseProvider = FutureProvider.family<Map<String, dynamic>, String>(
  (ref, id) async => Map<String, dynamic>.from(
    await ref.watch(apiProvider).get('/courses/$id'),
  ),
);
final lessonProvider = FutureProvider.family<Map<String, dynamic>, String>(
  (ref, id) async => Map<String, dynamic>.from(
    await ref.watch(apiProvider).get('/learning/$id'),
  ),
);
final bookmarkProvider = FutureProvider<List<dynamic>>(
  (ref) async => List.from(await ref.watch(apiProvider).get('/bookmarks')),
);
final certificateProvider = FutureProvider<List<dynamic>>(
  (ref) async => List.from(await ref.watch(apiProvider).get('/certificates')),
);
final notificationProvider = FutureProvider<List<dynamic>>(
  (ref) async => List.from(await ref.watch(apiProvider).get('/notifications')),
);
void refreshLearning(WidgetRef ref) {
  ref.invalidate(dashboardProvider);
  ref.invalidate(learningProvider);
  ref.invalidate(certificateProvider);
  ref.invalidate(notificationProvider);
}
