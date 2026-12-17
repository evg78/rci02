.class Lru/rci02/assistant/MainActivity$13;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->bkSaveDocuments(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$name:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 774
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$13;->val$reqId:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$13;->val$name:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 11

    .prologue
    const/4 v6, 0x0

    .line 776
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1d

    if-ge v0, v1, :cond_13

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$13;->val$reqId:Ljava/lang/String;

    const-string v2, ""

    const-string v3, "legacy"

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 806
    :goto_12
    return-void

    .line 779
    :cond_13
    :try_start_13
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_27

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    invoke-virtual {v0}, Ljava/io/File;->isFile()Z

    move-result v0

    if-nez v0, :cond_5f

    :cond_27
    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u043a\u043e\u043f\u0438\u044f \u043d\u0435 \u0433\u043e\u0442\u043e\u0432\u0430"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_2f
    .catch Ljava/lang/Exception; {:try_start_13 .. :try_end_2f} :catch_2f

    .line 802
    :catch_2f
    move-exception v0

    move-object v1, v6

    .line 803
    :goto_31
    if-eqz v1, :cond_3e

    :try_start_33
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const/4 v3, 0x0

    const/4 v4, 0x0

    invoke-virtual {v2, v1, v3, v4}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I
    :try_end_3e
    .catch Ljava/lang/Exception; {:try_start_33 .. :try_end_3e} :catch_166

    .line 804
    :cond_3e
    :goto_3e
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$13;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u043a\u043e\u043f\u0438\u044e: "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_12

    .line 780
    :cond_5f
    :try_start_5f
    new-instance v0, Landroid/content/ContentValues;

    invoke-direct {v0}, Landroid/content/ContentValues;-><init>()V

    .line 781
    const-string v1, "_display_name"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$13;->val$name:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 782
    const-string v1, "mime_type"

    const-string v2, "application/zip"

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 783
    const-string v1, "relative_path"

    const-string v2, "Documents/RCi02"

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 784
    const-string v1, "is_pending"

    const/4 v2, 0x1

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 785
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    const-string v2, "external"

    invoke-static {v2}, Landroid/provider/MediaStore$Files;->getContentUri(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-virtual {v1, v2, v0}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;
    :try_end_92
    .catch Ljava/lang/Exception; {:try_start_5f .. :try_end_92} :catch_2f

    move-result-object v1

    .line 786
    if-nez v1, :cond_9f

    :try_start_95
    new-instance v0, Ljava/io/IOException;

    const-string v2, "MediaStore \u043d\u0435 \u0441\u043e\u0437\u0434\u0430\u043b \u0444\u0430\u0439\u043b"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 802
    :catch_9d
    move-exception v0

    goto :goto_31

    .line 787
    :cond_9f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, v1}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object v2

    .line 788
    if-nez v2, :cond_b3

    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0444\u0430\u0439\u043b \u0434\u043b\u044f \u0437\u0430\u043f\u0438\u0441\u0438"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 790
    :cond_b3
    new-instance v3, Ljava/io/FileInputStream;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    invoke-direct {v3, v0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_be
    .catch Ljava/lang/Exception; {:try_start_95 .. :try_end_be} :catch_9d

    .line 791
    :try_start_be
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->copyAll(Ljava/io/InputStream;Ljava/io/OutputStream;)J
    invoke-static {v0, v3, v2}, Lru/rci02/assistant/MainActivity;->access$600(Lru/rci02/assistant/MainActivity;Ljava/io/InputStream;Ljava/io/OutputStream;)J

    move-result-wide v8

    invoke-virtual {v2}, Ljava/io/OutputStream;->flush()V
    :try_end_c7
    .catchall {:try_start_be .. :try_end_c7} :catchall_148

    :try_start_c7
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_ca
    .catch Ljava/io/IOException; {:try_start_c7 .. :try_end_ca} :catch_161
    .catch Ljava/lang/Exception; {:try_start_c7 .. :try_end_ca} :catch_9d

    :goto_ca
    :try_start_ca
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    .line 792
    new-instance v0, Landroid/content/ContentValues;

    invoke-direct {v0}, Landroid/content/ContentValues;-><init>()V

    const-string v2, "is_pending"

    const/4 v3, 0x0

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    invoke-virtual {v0, v2, v3}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 793
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const/4 v3, 0x0

    const/4 v4, 0x0

    invoke-virtual {v2, v1, v0, v3, v4}, Landroid/content/ContentResolver;->update(Landroid/net/Uri;Landroid/content/ContentValues;Ljava/lang/String;[Ljava/lang/String;)I

    .line 794
    iget-object v7, p0, Lru/rci02/assistant/MainActivity$13;->val$name:Ljava/lang/String;
    :try_end_e9
    .catch Ljava/lang/Exception; {:try_start_ca .. :try_end_e9} :catch_9d

    .line 796
    :try_start_e9
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v2, 0x1

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "_display_name"

    aput-object v4, v2, v3

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    :try_end_fd
    .catch Ljava/lang/Exception; {:try_start_e9 .. :try_end_fd} :catch_150
    .catchall {:try_start_e9 .. :try_end_fd} :catchall_159

    move-result-object v0

    .line 797
    if-eqz v0, :cond_172

    :try_start_100
    invoke-interface {v0}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v2

    if-eqz v2, :cond_172

    const/4 v2, 0x0

    invoke-interface {v0, v2}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;
    :try_end_10a
    .catch Ljava/lang/Exception; {:try_start_100 .. :try_end_10a} :catch_16c
    .catchall {:try_start_100 .. :try_end_10a} :catchall_169

    move-result-object v7

    move-object v2, v7

    .line 798
    :goto_10c
    if-eqz v0, :cond_170

    :try_start_10e
    invoke-interface {v0}, Landroid/database/Cursor;->close()V

    move-object v0, v2

    .line 799
    :goto_112
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "where"

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u0414\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u044b/RCi02/"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v3, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "size"

    invoke-virtual {v2, v0, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 800
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkDiscard()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$700(Lru/rci02/assistant/MainActivity;)V

    .line 801
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$13;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$13;->val$reqId:Ljava/lang/String;

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v4, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v3, v2, v4}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_146
    .catch Ljava/lang/Exception; {:try_start_10e .. :try_end_146} :catch_9d

    goto/16 :goto_12

    .line 791
    :catchall_148
    move-exception v0

    :try_start_149
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_14c
    .catch Ljava/io/IOException; {:try_start_149 .. :try_end_14c} :catch_164
    .catch Ljava/lang/Exception; {:try_start_149 .. :try_end_14c} :catch_9d

    :goto_14c
    :try_start_14c
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    throw v0

    .line 798
    :catch_150
    move-exception v0

    move-object v0, v6

    :goto_152
    if-eqz v0, :cond_16e

    invoke-interface {v0}, Landroid/database/Cursor;->close()V

    move-object v0, v7

    goto :goto_112

    :catchall_159
    move-exception v0

    move-object v2, v0

    :goto_15b
    if-eqz v6, :cond_160

    invoke-interface {v6}, Landroid/database/Cursor;->close()V

    :cond_160
    throw v2
    :try_end_161
    .catch Ljava/lang/Exception; {:try_start_14c .. :try_end_161} :catch_9d

    .line 791
    :catch_161
    move-exception v0

    goto/16 :goto_ca

    :catch_164
    move-exception v3

    goto :goto_14c

    .line 803
    :catch_166
    move-exception v1

    goto/16 :goto_3e

    .line 798
    :catchall_169
    move-exception v2

    move-object v6, v0

    goto :goto_15b

    :catch_16c
    move-exception v2

    goto :goto_152

    :cond_16e
    move-object v0, v7

    goto :goto_112

    :cond_170
    move-object v0, v2

    goto :goto_112

    :cond_172
    move-object v2, v7

    goto :goto_10c
.end method
