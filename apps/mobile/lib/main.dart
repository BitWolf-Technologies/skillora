import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'providers/providers.dart';
import 'screens/home.dart';
import 'screens/learning.dart';
import 'screens/account.dart';
import 'widgets/common.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: SkilloraApp()));
}

final routerProvider = Provider<GoRouter>(
  (ref) => GoRouter(
    routes: [
      GoRoute(path: '/', builder: (_, _) => const HomeScreen()),
      GoRoute(path: '/discover', builder: (_, _) => const DiscoverScreen()),
      GoRoute(path: '/learning', builder: (_, _) => const MyLearningScreen()),
      GoRoute(
        path: '/course/:id',
        builder: (_, s) => CourseScreen(id: s.pathParameters['id']!),
      ),
      GoRoute(
        path: '/learn/:id',
        builder: (_, s) => LessonScreen(
          id: s.pathParameters['id']!,
          initialLesson: s.uri.queryParameters['lesson'],
        ),
      ),
      GoRoute(
        path: '/quiz/:id',
        builder: (_, s) => QuizScreen(id: s.pathParameters['id']!),
      ),
      GoRoute(path: '/bookmarks', builder: (_, _) => const BookmarksScreen()),
      GoRoute(
        path: '/certificates',
        builder: (_, _) => const CertificatesScreen(),
      ),
      GoRoute(
        path: '/notifications',
        builder: (_, _) => const NotificationsScreen(),
      ),
      GoRoute(path: '/profile', builder: (_, _) => const ProfileScreen()),
    ],
    errorBuilder: (context, state) => Scaffold(
      body: EmptyState(
        title: 'This page has moved',
        text: 'Head back to your learning space.',
        action: FilledButton(
          onPressed: () => context.go('/'),
          child: const Text('Go home'),
        ),
      ),
    ),
  ),
);

class SkilloraApp extends ConsumerWidget {
  const SkilloraApp({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.listen(authProvider, (previous, next) {
      final before = previous?.valueOrNull;
      final after = next.valueOrNull;
      if (after != null && after['_id'] != before?['_id']) {
        ref.invalidate(dashboardProvider);
        ref.invalidate(learningProvider);
        ref.invalidate(categoryProvider);
        ref.invalidate(bookmarkProvider);
        ref.invalidate(certificateProvider);
        ref.invalidate(notificationProvider);
        ref.invalidate(courseProvider);
        ref.invalidate(lessonProvider);
      }
    });
    ThemeData theme(Brightness brightness) {
      final scheme =
          ColorScheme.fromSeed(
            seedColor: purple,
            brightness: brightness,
          ).copyWith(
            primary: purple,
            onPrimary: Colors.white,
            secondary: brightness == Brightness.light
                ? const Color(0xFF4C1D95)
                : const Color(0xFFD8B4FE),
            onSecondary: brightness == Brightness.light
                ? Colors.white
                : const Color(0xFF2E1065),
            tertiary: const Color(0xFFFBBF24),
            onTertiary: const Color(0xFF2E1065),
            onSurface: brightness == Brightness.light
                ? const Color(0xFF2E1065)
                : const Color(0xFFF5F3FF),
            primaryContainer: brightness == Brightness.light
                ? const Color(0xFFF5F3FF)
                : const Color(0xFF4C1D95),
            onPrimaryContainer: brightness == Brightness.light
                ? const Color(0xFF2E1065)
                : const Color(0xFFF5F3FF),
          );
      return ThemeData(
        fontFamily: 'Manrope',
        useMaterial3: true,
        colorScheme: scheme,
        scaffoldBackgroundColor: brightness == Brightness.light
            ? const Color(0xFFF5F3FF)
            : const Color(0xFF15131D),
        appBarTheme: AppBarTheme(
          backgroundColor: brightness == Brightness.light
              ? const Color(0xFFF5F3FF)
              : const Color(0xFF15131D),
          surfaceTintColor: Colors.transparent,
          centerTitle: false,
        ),
        cardTheme: CardThemeData(
          color: scheme.surface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: BorderSide(
              color: scheme.outlineVariant.withValues(alpha: .5),
            ),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: scheme.surface,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8),
            borderSide: BorderSide(color: scheme.outlineVariant),
          ),
        ),
        filledButtonTheme: FilledButtonThemeData(
          style: FilledButton.styleFrom(
            backgroundColor: purple,
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 17),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        ),
      );
    }

    return MaterialApp.router(
      title: 'Skillora',
      debugShowCheckedModeBanner: false,
      theme: theme(Brightness.light),
      darkTheme: theme(Brightness.dark),
      themeMode: ref.watch(themeProvider),
      routerConfig: ref.watch(routerProvider),
      builder: (context, child) {
        final auth = ref.watch(authProvider);
        return auth.when(
          data: (user) => user == null ? const WelcomeScreen() : child!,
          loading: () =>
              const Scaffold(body: Center(child: CircularProgressIndicator())),
          error: (_, _) => const WelcomeScreen(),
        );
      },
    );
  }
}

class AppFrame extends ConsumerWidget {
  const AppFrame({
    super.key,
    required this.title,
    required this.child,
    this.index = 0,
    this.actions,
  });
  final String title;
  final Widget child;
  final int index;
  final List<Widget>? actions;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authProvider).valueOrNull;
    final student = user?['role'] == 'student';
    return Scaffold(
      appBar: AppBar(
        title: Text(
          title,
          style: const TextStyle(
            fontSize: 21,
            fontWeight: FontWeight.w800,
            letterSpacing: -.7,
          ),
        ),
        actions:
            actions ??
            [
              IconButton(
                tooltip: 'Notifications',
                onPressed: () => context.push('/notifications'),
                icon: const Icon(Icons.notifications_none),
              ),
              IconButton(
                tooltip: 'Profile & settings',
                onPressed: () => context.push('/profile'),
                icon: const Icon(Icons.account_circle_outlined),
              ),
            ],
      ),
      body: Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 850),
          child: child,
        ),
      ),
      bottomNavigationBar: student
          ? NavigationBar(
              selectedIndex: index,
              onDestinationSelected: (i) =>
                  context.go(['/', '/discover', '/learning', '/bookmarks'][i]),
              destinations: const [
                NavigationDestination(
                  icon: Icon(Icons.grid_view_outlined),
                  label: 'Overview',
                ),
                NavigationDestination(
                  icon: Icon(Icons.explore_outlined),
                  label: 'Explore',
                ),
                NavigationDestination(
                  icon: Icon(Icons.menu_book_outlined),
                  label: 'My learning',
                ),
                NavigationDestination(
                  icon: Icon(Icons.bookmark_border),
                  label: 'Saved',
                ),
              ],
            )
          : null,
    );
  }
}
