.class Lru/rci02/assistant/MainActivity$SelWebView$2;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/view/ActionMode$Callback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$SelWebView;->wrap(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode$Callback;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity$SelWebView;

.field final synthetic val$cb:Landroid/view/ActionMode$Callback;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$SelWebView;Landroid/view/ActionMode$Callback;)V
    .registers 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 103
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->val$cb:Landroid/view/ActionMode$Callback;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onActionItemClicked(Landroid/view/ActionMode;Landroid/view/MenuItem;)Z
    .registers 4

    .prologue
    .line 106
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->val$cb:Landroid/view/ActionMode$Callback;

    invoke-interface {v0, p1, p2}, Landroid/view/ActionMode$Callback;->onActionItemClicked(Landroid/view/ActionMode;Landroid/view/MenuItem;)Z

    move-result v0

    return v0
.end method

.method public onCreateActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z
    .registers 5

    .prologue
    .line 104
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->val$cb:Landroid/view/ActionMode$Callback;

    invoke-interface {v0, p1, p2}, Landroid/view/ActionMode$Callback;->onCreateActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z

    move-result v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iget-boolean v1, v1, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    if-eqz v1, :cond_f

    invoke-interface {p2}, Landroid/view/Menu;->clear()V

    :cond_f
    return v0
.end method

.method public onDestroyActionMode(Landroid/view/ActionMode;)V
    .registers 3

    .prologue
    .line 107
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->val$cb:Landroid/view/ActionMode$Callback;

    invoke-interface {v0, p1}, Landroid/view/ActionMode$Callback;->onDestroyActionMode(Landroid/view/ActionMode;)V

    return-void
.end method

.method public onPrepareActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z
    .registers 5

    .prologue
    .line 105
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->val$cb:Landroid/view/ActionMode$Callback;

    invoke-interface {v0, p1, p2}, Landroid/view/ActionMode$Callback;->onPrepareActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z

    move-result v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$SelWebView$2;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iget-boolean v1, v1, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    if-eqz v1, :cond_f

    invoke-interface {p2}, Landroid/view/Menu;->clear()V

    :cond_f
    return v0
.end method
